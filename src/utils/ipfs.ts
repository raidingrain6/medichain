export const uploadToIPFS = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/upload', { method: 'POST', body: formData });
  const data = await res.json();
  if (!res.ok) {
    console.error("Error uploading to IPFS:", data.error);
    throw new Error(data.error);
  }
  return data.cid; // This is the CID we need for the blockchain
};
