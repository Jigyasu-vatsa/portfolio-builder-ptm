import PaytmChecksum from 'paytmchecksum';

export async function generatePaytmBodySignature(
  body: Record<string, unknown> | string,
  merchantKey: string
): Promise<string> {
  if (!merchantKey) {
    throw new Error('Paytm Merchant Key is required to generate checksum.');
  }
  const payload = typeof body === 'string' ? body : JSON.stringify(body);
  return PaytmChecksum.generateSignature(payload, merchantKey);
}

export async function verifyPaytmBodySignature(
  body: Record<string, unknown> | string,
  merchantKey: string,
  checksum: string
): Promise<boolean> {
  if (!merchantKey || !checksum || !body) return false;
  try {
    if (typeof body === 'string') {
      return await PaytmChecksum.verifySignature(body, merchantKey, checksum);
    }
    const clone: Record<string, unknown> = { ...body };
    delete clone.CHECKSUMHASH;
    return await PaytmChecksum.verifySignature(JSON.stringify(clone), merchantKey, checksum);
  } catch {
    return false;
  }
}

export async function verifyPaytmFormChecksum(
  params: Record<string, string>,
  merchantKey: string,
  checksum: string
): Promise<boolean> {
  if (!merchantKey || !checksum || !params) return false;
  try {
    const clone: Record<string, string> = { ...params };
    delete clone.CHECKSUMHASH;
    return await PaytmChecksum.verifySignature(clone, merchantKey, checksum);
  } catch {
    return false;
  }
}
