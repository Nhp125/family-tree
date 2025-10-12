import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const StorySection = () => {
  const [visibleChapters, setVisibleChapters] = useState(0);
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { threshold: 0.3 });

  const storyChapters = [
    {
      id: 1,
      title: "Chương I: Khởi Đầu Hành Trình",
      content: `RiO là một cậu bé nhỏ sống trong một ngôi nhà ấm áp, nhưng trong tim cậu luôn có một câu hỏi lớn: "Gia đình mình giống như gì nhỉ?" Một đêm, khi ngắm nhìn bầu trời đầy sao, RiO bỗng thấy mình như đang lơ lửng trong không gian bao la.\n\nMỗi ngôi sao trên trời như một thành viên trong gia đình, mỗi hành tinh như một câu chuyện riêng biệt nhưng lại kết nối với nhau bằng sức hút kỳ diệu của tình yêu thương.`,
      color: "from-secondary to-accent"
    },
    {
      id: 2,
      title: "Chương II: Khám Phá Vũ Trụ Gia Đình",
      content: `Trong hành trình khám phá, RiO nhận ra rằng mẹ giống như mặt trời - luôn tỏa sáng và sưởi ấm mọi người xung quanh. Bố như một hành tinh mạnh mẽ, luôn bảo vệ và dẫn đường cho cả gia đình.\n\nCác anh chị em như những vệ tinh nhỏ, đôi khi xa cách nhưng luôn quay quanh nhau trong quỹ đạo của tình thương. Còn RiO, cậu bé nhỏ, là một ngôi sao mới lớn, đang học cách tỏa sáng theo cách riêng của mình.`,
      color: "from-accent to-cosmic-energy"
    },
    {
      id: 3,
      title: "Chương III: Sức Mạnh Kết Nối",
      content: `RiO hiểu ra rằng dù mỗi thành viên trong gia đình có thể khác biệt như những thiên thể trong vũ trụ, nhưng tất cả đều được kết nối bởi một sức mạnh vô hình - đó chính là tình yêu thương.\n\nKhông có khoảng cách nào có thể ngăn cách được tình cảm gia đình, giống như cách các ngôi sao vẫn tỏa sáng cho nhau dù cách xa hàng triệu năm ánh sáng. Hành trình khám phá vũ trụ gia đình của RiO chỉ mới bắt đầu...`,
      color: "from-cosmic-energy to-secondary"
    }
  ];

  useEffect(() => {
    if (isInView) {
      const timer = setInterval(() => {
        setVisibleChapters(prev => {
          if (prev < storyChapters?.length) {
            return prev + 1;
          }
          clearInterval(timer);
          return prev;
        });
      }, 2000);

      return () => clearInterval(timer);
    }
  }, [isInView, storyChapters?.length]);

  return (
    <section ref={sectionRef} className="py-20 px-6 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-secondary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl"></div>
      </div>
      <div className="max-w-4xl mx-auto relative z-10">
        {/* Section Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-foreground font-accent mb-6">
            <span className="bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">
              Câu Chuyện Vũ Trụ
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Theo chân RiO khám phá những bí mật kỳ diệu về gia đình qua hành trình vũ trụ đầy cảm xúc
          </p>
        </motion.div>

        {/* Story Chapters */}
        <div className="space-y-12">
          {storyChapters?.map((chapter, index) => (
            <motion.div
              key={chapter?.id}
              className={`floating-content rounded-2xl p-8 ${
                index % 2 === 0 ? 'ml-0 mr-8' : 'ml-8 mr-0'
              }`}
              initial={{ opacity: 0, x: index % 2 === 0 ? -100 : 100 }}
              animate={
                visibleChapters > index
                  ? { opacity: 1, x: 0 }
                  : { opacity: 0, x: index % 2 === 0 ? -100 : 100 }
              }
              transition={{ duration: 1.2, ease: "easeOut" }}
            >
              {/* Chapter Header */}
              <div className="mb-6">
                <div className={`inline-block px-4 py-2 rounded-full bg-gradient-to-r ${chapter?.color} text-primary-foreground text-sm font-medium mb-4`}>
                  Chương {chapter?.id}
                </div>
                <h3 className="text-2xl md:text-3xl font-semibold text-foreground font-accent">
                  {chapter?.title}
                </h3>
              </div>

              {/* Chapter Content */}
              <div className="prose prose-lg max-w-none">
                {chapter?.content?.split('\n\n')?.map((paragraph, pIndex) => (
                  <motion.p
                    key={pIndex}
                    className="text-muted-foreground leading-relaxed mb-4 last:mb-0"
                    initial={{ opacity: 0, y: 20 }}
                    animate={
                      visibleChapters > index
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 20 }
                    }
                    transition={{ 
                      duration: 0.8, 
                      delay: 0.3 + (pIndex * 0.2),
                      ease: "easeOut" 
                    }}
                  >
                    {paragraph?.split('\n')?.map((line, lIndex) => (
                      <React.Fragment key={lIndex}>
                        {line}
                        {lIndex < paragraph?.split('\n')?.length - 1 && <br />}
                      </React.Fragment>
                    ))}
                  </motion.p>
                ))}
              </div>

              {/* Decorative Elements */}
              <div className="absolute -top-2 -right-2 w-4 h-4 bg-accent rounded-full opacity-60 animate-float"></div>
              <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-secondary rounded-full opacity-40 animate-float" style={{ animationDelay: '1s' }}></div>
            </motion.div>
          ))}
        </div>

        {/* Story Continuation Hint */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0 }}
          animate={visibleChapters >= storyChapters?.length ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: 1 }}
        >
          <p className="text-lg text-accent font-medium">
            Hành trình của RiO chỉ mới bắt đầu...
          </p>
          <div className="flex justify-center mt-4 space-x-2">
            {[...Array(3)]?.map((_, i) => (
              <motion.div
                key={i}
                className="w-2 h-2 bg-accent rounded-full"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ 
                  duration: 1.5, 
                  repeat: Infinity, 
                  delay: i * 0.3 
                }}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default StorySection;