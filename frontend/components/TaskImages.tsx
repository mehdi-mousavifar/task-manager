"use client";
import { useRef, useState } from "react";
import {
  useListTaskImagesQuery,
  useUploadTaskImagesMutation,
  useDeleteTaskImageMutation,
} from "@/store/apis/api";

export default function TaskImages({ taskId }: { taskId: number | string }) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [caption, setCaption] = useState("");
  const { data: images, isFetching } = useListTaskImagesQuery({ taskId });
  const [upload, { isLoading: uploading }] = useUploadTaskImagesMutation();
  const [remove, { isLoading: deleting }] = useDeleteTaskImageMutation();

  const onPick = () => fileRef.current?.click();

  const onChangeFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    try {
      await upload({ taskId, files, caption }).unwrap();
      setCaption("");
      if (fileRef.current) fileRef.current.value = "";
    } catch (err) {
      console.error("Upload failed", err);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2 items-center">
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={onChangeFiles}
        />
        <button
          onClick={onPick}
          className="rounded border px-2 py-1 text-xs hover:bg-gray-50"
          disabled={uploading}
        >
          {uploading ? "Uploading…" : "Add photos"}
        </button>
        <input
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Caption (optional)"
          className="border rounded px-2 py-1 text-xs"
        />
      </div>

      {isFetching && (
        <div className="text-xs text-gray-500">Loading images…</div>
      )}

      <div className="grid grid-cols-3 gap-2">
        {(images ?? []).map((img) => (
          <div key={String(img.id)} className="relative group">
            {/* Use next/image in real app for optimization */}
            {/* @ts-ignore url provided by serializer */}
            <img
              src={img.url}
              alt={img.caption ?? ""}
              className="w-full h-24 object-cover rounded"
            />
            <button
              onClick={() => remove({ imageId: img.id, taskId })}
              className="absolute top-1 right-1 hidden group-hover:block bg-white/80 rounded px-1 text-[10px] border"
              disabled={deleting}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
