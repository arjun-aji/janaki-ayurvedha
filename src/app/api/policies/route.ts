import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { getAllPolicies, updatePolicy } from '@/lib/cmsStore';
import { PolicyDocument, PolicyType } from '@/types/store';

export async function GET() {
  const policies = await getAllPolicies();
  return NextResponse.json({ policies });
}

export async function PUT(request: Request) {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<PolicyDocument> & { type?: PolicyType };
    if (!body.type) {
      return NextResponse.json({ error: 'Policy type is required.' }, { status: 400 });
    }
    const updated = await updatePolicy(body.type, body);
    if (!updated) {
      return NextResponse.json({ error: 'Policy not found.' }, { status: 404 });
    }
    return NextResponse.json({ policy: updated });
  } catch {
    return NextResponse.json({ error: 'Unable to update policy.' }, { status: 400 });
  }
}
