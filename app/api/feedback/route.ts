// Copyright (c) ZeroC, Inc.

import { NextRequest, NextResponse } from 'next/server';
import { createTransport } from 'nodemailer';
import type { FeedbackData } from '@/types';

const to = 'info@zeroc.com';
const from = 'IceRPC Docs Feedback <no-reply-contact-us@zeroc.com>';
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

// Create a transporter of nodemailer
const transporter = createTransport({
  host: 'email-smtp.us-east-1.amazonaws.com',
  port: 587,
  auth: {
    user: process.env.ZEROC_SMTP_USERNAME,
    pass: process.env.ZEROC_SMTP_PASSWORD
  }
});

export async function POST(request: NextRequest) {
  const data: FeedbackData = await request.json();

  // Construct the URL of the page from the base URL and path
  const pageUrl = new URL('/', baseUrl);
  pageUrl.pathname = data.path;
  const result = await sendFeedback(to, from, pageUrl.href, data);

  // Check if email was sent successfully
  const success = result.accepted.length > 0;

  // Log error if email was not sent successfully
  if (!success) {
    console.error('Error sending feedback email: ', result);
  }

  // Return response
  return new NextResponse(
    success ? 'Email sent successfully' : 'Error sending email',
    {
      status: success ? 200 : 500,
      headers: {
        'Content-Type': 'text/plain'
      }
    }
  );
}

async function sendFeedback(
  to: string,
  from: string,
  url: string,
  data: FeedbackData
) {
  const { email, option, additionalFeedback, title, platform } = data;
  return await transporter.sendMail({
    from,
    to,
    replyTo: email,
    subject: 'Feedback from IceRPC Docs',
    text: `${email || 'An anonymous user'} left feedback on the documentation page '${title}'.

Selected option: ${option}
Language: ${platform}
Additional feedback: ${additionalFeedback ?? 'None'}

Page: ${url}
`
  });
}
