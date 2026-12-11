const getUploadPath = (file) =>
  file.id ? `/api/uploads/${file.id}` : `/uploads/${file.filename}`;

export default getUploadPath;
