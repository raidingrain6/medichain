// Runs on the server, so the Pinata token never reaches the browser.
export async function POST(request: Request) {
  const token = process.env.PINATA_JWT;
  if (!token) {
    return Response.json({ error: "PINATA_JWT is not set" }, { status: 500 });
  }

  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "No file provided" }, { status: 400 });
  }

  const body = new FormData();
  body.append("file", file);

  const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body,
  });
  if (!res.ok) {
    console.error("Pinata upload failed:", res.status);
    return Response.json({ error: "Pinata upload failed" }, { status: 502 });
  }

  const { IpfsHash } = await res.json();
  return Response.json({ cid: IpfsHash });
}
