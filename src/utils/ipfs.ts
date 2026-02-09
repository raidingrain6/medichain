const PINATA_JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiI0NjE0N2FkZC1lMjNkLTQ5NDAtOTk5NS0zNzNiOGYwNmNlNGQiLCJlbWFpbCI6Im1vdmllc21heDIwMDdAZ21haWwuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBpbl9wb2xpY3kiOnsicmVnaW9ucyI6W3siZGVzaXJlZFJlcGxpY2F0aW9uQ291bnQiOjEsImlkIjoiRlJBMSJ9LHsiZGVzaXJlZFJlcGxpY2F0aW9uQ291bnQiOjEsImlkIjoiTllDMSJ9XSwidmVyc2lvbiI6MX0sIm1mYV9lbmFibGVkIjpmYWxzZSwic3RhdHVzIjoiQUNUSVZFIn0sImF1dGhlbnRpY2F0aW9uVHlwZSI6InNjb3BlZEtleSIsInNjb3BlZEtleUtleSI6ImZmNWEzYTNhYjczNGY3Y2ZjMGExIiwic2NvcGVkS2V5U2VjcmV0IjoiNzRkNWZkMTgxODk4MjI1YzMyOTU3YWMzMDlhNmZlMjgzY2IwYWRhZTMzODMxMmNhNGUxZjllNzFhZGU1ODE5ZCIsImV4cCI6MTgwMjEzMjk5OX0.PpnoV6MMG3ybXRmDjoWuj8CYewZmwuT9y4W9xuuGw2Y"; // Paste your JWT here

export const uploadToIPFS = async (file: File) => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PINATA_JWT}`,
      },
      body: formData,
    });

    const data = await res.json();
    return data.IpfsHash; // This is the CID we need for the blockchain
  } catch (error) {
    console.error("Error uploading to IPFS:", error);
    throw error;
  }
};