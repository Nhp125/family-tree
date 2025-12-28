import { useState } from "react";
import { updateTree } from "../../services/treeService";

const EditTreeModal = ({ tree, onClose, onUpdated }) => {
  const [name, setName] = useState(tree.name);
  const [description, setDescription] = useState(tree.description);

  const handleSubmit = async () => {
    const updated = await updateTree(tree.id, { name, description });
    onUpdated(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-card p-6 rounded-xl w-[400px]">
        <h3 className="text-xl font-bold mb-4">Sửa cây</h3>
        <input
          className="w-full mb-3 p-2 rounded"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <textarea
          className="w-full mb-4 p-2 rounded"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <button onClick={onClose}>Huỷ</button>
          <button onClick={handleSubmit} className="bg-accent px-4 py-2 text-white rounded">
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditTreeModal;
