import React, { useState, useRef } from "react";
import axios from "axios";
import Cropper from "react-cropper";
import "cropperjs/dist/cropper.css";
import Resizer from "react-image-file-resizer";

export default function Upload() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [thumbnailUrl, setThumbnailUrl] = useState<string>("");
  const [caption, setCaption] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showOriginal, setShowOriginal] = useState(false);

  const cropperRef = useRef<HTMLImageElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileSelected = e.target.files?.[0];
    if (fileSelected) {
      setFile(fileSelected);
      setPreview(URL.createObjectURL(fileSelected));
    }
  };

  const compressImage = (file: File): Promise<File> =>
    new Promise((resolve) => {
      Resizer.imageFileResizer(file, 800, 800, "JPEG", 80, 0, (uri) => {
        resolve(uri as File);
      }, "file");
    });

  const handleUpload = async () => {
    if (!file) {
      alert("Vui lòng chọn file trước!");
      return;
    }
    setIsLoading(true);

    try {
      let finalFile: File = file;
      if (cropperRef.current && (cropperRef.current as any).cropper) {
        const cropper = (cropperRef.current as any).cropper;
        const canvas = cropper.getCroppedCanvas();
        const blob: Blob = await new Promise((resolve) =>
          canvas.toBlob(resolve, "image/jpeg")
        );
        finalFile = new File([blob], file.name, { type: "image/jpeg" });
      }

      const compressedFile = await compressImage(finalFile);

      const formData = new FormData();
      formData.append("file", compressedFile);
      formData.append("upload_preset", "dung9393");
      formData.append("cloud_name", "du978lsle");
      formData.append("context", `caption=${caption}`);

      const res = await axios.post(
        "https://api.cloudinary.com/v1_1/du978lsle/image/upload",
        formData
      );

      const secureUrl = res.data.secure_url;
      setImageUrl(secureUrl);

      const parts = secureUrl.split("/upload/");
      const thumb = `${parts[0]}/upload/w_200,h_200,c_fill/${parts[1]}`;
      setThumbnailUrl(thumb);
    } catch (err) {
      console.error("Lỗi upload:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Upload Ảnh Cloudinary</h1>

      <input type="file" onChange={handleChange} className="mb-2" />
      {preview && (
        <div className="mb-2">
          <Cropper
            src={preview}
            style={{ height: 300, width: "100%" }}
            aspectRatio={1}
            guides={true}
            ref={cropperRef}
            viewMode={1}
          />
        </div>
      )}

      <input
        type="text"
        placeholder="Nhập caption..."
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        className="border p-2 mb-2 w-full"
      />

      <button
        onClick={handleUpload}
        disabled={isLoading}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        {isLoading ? "Đang upload..." : "Upload"}
      </button>

      {thumbnailUrl && (
        <div className="mt-4">
          <p>Ảnh Thumbnail:</p>
          <img
            src={thumbnailUrl}
            alt="thumbnail"
            className="cursor-pointer border rounded"
            onClick={() => setShowOriginal(!showOriginal)}
          />
          {showOriginal && imageUrl && (
            <div className="mt-4">
              <img src={imageUrl} alt="uploaded" className="max-w-md" />
            </div>
          )}
          <p className="mt-2">Caption: {caption}</p>
          <p className="text-sm text-gray-500 break-all">URL: {imageUrl}</p>
        </div>
      )}
    </div>
  );
}
