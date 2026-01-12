import prisma from "../utils/prisma";
import notificationService from "./notification.service";
import * as cron from "node-cron";

/**
 * Scheduler Service
 * Handles scheduled notifications for birthdays, anniversaries, and events
 */
export class SchedulerService {
  private cronJob: any = null;

  /**
   * Start the scheduler
   */
  start() {
    const isProduction = process.env.NODE_ENV === 'production';

    if (isProduction) {
      console.log("🕐 Scheduler service started (Running every 15 minutes in production)");
      // Run every 15 minutes in production to save connection pool
      this.cronJob = cron.schedule("*/15 * * * *", () => {
        this.runDailyTasks();
      });
    } else {
      console.log("🕐 Scheduler service started (Running every minute for testing)");
      // Run immediately on start in dev
      this.runDailyTasks();
      // Run every minute in development for testing
      this.cronJob = cron.schedule("* * * * *", () => {
        this.runDailyTasks();
      });
    }
  }

  /**
   * Stop the scheduler
   */
  stop() {
    if (this.cronJob) {
      this.cronJob.stop();
      this.cronJob = null;
      console.log("🛑 Scheduler service stopped");
    }
  }

  /**
   * Run all scheduled tasks
   * (Renamed back to runDailyTasks for compatibility, though it runs more often now)
   */
  async runDailyTasks() {
    // console.log("📅 Running scheduled tasks...");

    try {
      await Promise.all([
        this.checkUpcomingBirthdays(),
        this.checkUpcomingEvents(),
      ]);
      // console.log("✅ Scheduled tasks completed");
    } catch (error) {
      console.error("❌ Error running scheduled tasks:", error);
    }
  }

  /**
   * Check for upcoming birthdays (Same Day Reminder)
   * Sends 00:00 AM notification for birthdays today
   */
  async checkUpcomingBirthdays() {
    try {
      const today = new Date();
      // We check if a notification was sent "today".
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

      // Get all families with their members
      const families = await prisma.family.findMany({
        select: {
          id: true,
          name: true,
          adminId: true,
          users: { select: { id: true } },
          members: {
            where: {
              isDeleted: false,
              birthDate: { not: null },
            },
            select: {
              id: true,
              name: true,
              birthDate: true,
            },
          },
        },
      });

      for (const family of families) {
        for (const member of family.members) {
          if (!member.birthDate) continue;

          // Check if today is birthday
          const birthDate = new Date(member.birthDate);
          if (birthDate.getDate() === today.getDate() && birthDate.getMonth() === today.getMonth()) {

            // Birthday is TODAY!
            // Check deduplication
            const existingNotification = await prisma.notification.findFirst({
              where: {
                type: "BIRTHDAY_REMINDER",
                familyId: family.id,
                data: {
                  path: ["memberId"],
                  equals: member.id,
                },
                createdAt: {
                  gte: todayStart, // Sent today
                },
              },
            });

            if (existingNotification) continue;

            // Notify Users
            const userIds = [...new Set([...family.users.map((u) => u.id), family.adminId])];

            for (const userId of userIds) {
              await notificationService.createNotification({
                userId,
                familyId: family.id,
                type: "BIRTHDAY_REMINDER",
                title: "Sinh nhật hôm nay! 🎂",
                message: `Hôm nay là sinh nhật của ${member.name}. Hãy gửi lời chúc mừng nhé!`,
                data: {
                  memberId: member.id,
                  personName: member.name,
                  birthDate: member.birthDate.toISOString(),
                  daysUntil: 0,
                  familyName: family.name,
                },
              });
            }
            console.log(`📧 Birthday reminder sent for ${member.name}`);
          }
        }
      }
    } catch (error) {
      console.error("Error checking birthdays:", error);
    }
  }

  /**
   * Check for upcoming events based on 'Event.reminder' setting
   */
  async checkUpcomingEvents() {
    try {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      // Fetch all future events (e.g., within next 40 days) to be safe
      const futureLimit = new Date(now);
      futureLimit.setDate(futureLimit.getDate() + 40);

      const events = await prisma.event.findMany({
        where: {
          eventDate: {
            gte: todayStart,
            lte: futureLimit,
          },
        },
        include: {
          family: {
            select: {
              id: true,
              name: true,
              adminId: true,
              users: { select: { id: true } },
            },
          },
        },
      });

      for (const event of events) {
        // Parse reminder (in minutes)
        if (!event.reminder) continue; // No reminder set

        const reminderMinutes = parseInt(event.reminder, 10);
        if (isNaN(reminderMinutes)) continue;

        const eventDate = new Date(event.eventDate);

        // Calculate when the reminder should trigger
        // Trigger Time = Event Date - Reminder Minutes
        const triggerTime = new Date(eventDate.getTime() - reminderMinutes * 60 * 1000);

        let shouldNotify = false;

        // Logic:
        const isDailyReminder = reminderMinutes >= 24 * 60; // 1 day or more

        if (isDailyReminder) {
          const triggerDateStart = new Date(triggerTime.getFullYear(), triggerTime.getMonth(), triggerTime.getDate());
          // If today is the trigger day
          // We use UTC Dates locally to avoid confusion, or rely on system time being consistent 
          // (Since user is changing system time, `new Date()` will reflect that).
          if (todayStart.getTime() === triggerDateStart.getTime()) {
            shouldNotify = true;
          }
        } else {
          // Intraday reminder (e.g. 1 hour before)
          // Check if current time is within 2 minutes of trigger time
          const diff = Math.abs(now.getTime() - triggerTime.getTime());
          if (diff <= 2 * 60 * 1000) { // 2 minute window
            shouldNotify = true;
          }
        }

        if (shouldNotify) {
          // Deduplication: Check if sent TODAY (for daily)
          const duplicateCheckTime = isDailyReminder ? todayStart : new Date(now.getTime() - 30 * 60 * 1000);

          const existingNotification = await prisma.notification.findFirst({
            where: {
              type: "EVENT_REMINDER",
              familyId: event.familyId,
              data: {
                path: ["eventId"],
                equals: event.id,
              },
              createdAt: {
                gte: duplicateCheckTime,
              },
            },
          });

          if (existingNotification) continue;

          // Send Notification
          const userIds = [...new Set([...event.family.users.map((u) => u.id), event.family.adminId])];

          // Format time display
          const daysUntil = Math.ceil((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
          const timeString = daysUntil <= 0 ? "sắp diễn ra" : (daysUntil + " ngày nữa");

          for (const userId of userIds) {
            await notificationService.createNotification({
              userId,
              familyId: event.familyId,
              type: "EVENT_REMINDER",
              title: `⏰ Nhắc nhở: ${event.title}`,
              message: `Sự kiện "${event.title}" sẽ diễn ra ${timeString}.`,
              data: {
                eventId: event.id,
                eventTitle: event.title,
                eventType: event.eventType,
                eventDate: event.eventDate.toISOString(),
                daysUntil: daysUntil,
                familyName: event.family.name,
              },
            });
          }
          console.log(`📧 Event reminder sent for "${event.title}"`);
        }
      }
    } catch (error) {
      console.error("Error checking events:", error);
    }
  }

  // Placeholder for anniversaries to keep interface consistent
  async checkUpcomingAnniversaries() { }
}

export default new SchedulerService();
