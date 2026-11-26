import { createHash } from "node:crypto";

function escapeHTML(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character]
  );
}

export async function sendBookingConfirmationEmail({
  patientName,
  patientEmail,
  reference,
  bookingKey,
}) {
  const apiKey = process.env.RESEND_API_KEY;

  const from =
    process.env.PINNOR_BOOKING_EMAIL_FROM;

  if (!apiKey || !from) {
    return {
      status: "not_configured",
    };
  }

  const email = String(patientEmail || "")
    .trim()
    .toLowerCase();

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return {
      status: "failed",
    };
  }

  const name = String(
    patientName || "Patient"
  )
    .trim()
    .slice(0, 120);

  const bookingReference = String(
    reference || ""
  )
    .trim()
    .slice(0, 120);

  const uniqueKey = createHash("sha256")
    .update(
      `pinnor-confirmation:${bookingKey}:${email}`
    )
    .digest("hex");

  const referenceHTML = bookingReference
    ? `
      <p>
        <strong>Booking reference:</strong>
        ${escapeHTML(bookingReference)}
      </p>
    `
    : "";

  const referenceText = bookingReference
    ? `\nBooking reference: ${bookingReference}`
    : "";

  const html = `
    <div
      style="
        font-family: Arial, sans-serif;
        max-width: 560px;
        margin: auto;
        color: #202820;
      "
    >
      <div
        style="
          background: #0cad4a;
          padding: 22px 28px;
          color: white;
        "
      >
        <h1
          style="
            margin: 0;
            font-size: 26px;
          "
        >
          Pinnor
        </h1>
      </div>

      <div
        style="
          padding: 28px;
          border: 1px solid #e4e9e5;
        "
      >
        <h2 style="margin-top: 0;">
          Appointment Confirmed!
        </h2>

        <p>
          Hello ${escapeHTML(name)},
        </p>

        <p>
          Your appointment booking with Pinnor
          has been confirmed successfully.
        </p>

        ${referenceHTML}

        <p>
          Please keep your booking details
          for your records.
        </p>

        <p>
          Thank you for choosing Pinnor.
        </p>

        <p
          style="
            color: #69736b;
            font-size: 13px;
            margin-top: 30px;
          "
        >
          This is an automated appointment
          confirmation email from Pinnor.
        </p>
      </div>
    </div>
  `;

  const text =
    `Hello ${name},\n\n` +
    "Your Pinnor appointment booking has been confirmed." +
    referenceText +
    "\n\nPlease keep your booking details for your records." +
    "\n\nThank you for choosing Pinnor.";

  try {
    const response = await fetch(
      "https://api.resend.com/emails",
      {
        method: "POST",

        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key":
            `pinnor-booking-${uniqueKey}`,
        },

        body: JSON.stringify({
          from,
          to: [email],
          subject:
            "Your Pinnor Appointment is Confirmed",
          html,
          text,
        }),

        cache: "no-store",

        signal:
          AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) {
      console.error(
        "Pinnor booking email rejected:",
        response.status
      );

      return {
        status: "failed",
      };
    }

    return {
      // Accepted by Resend for processing,
      // not proof of inbox delivery.
      status: "accepted",
    };
  } catch {
    console.error(
      "Pinnor booking confirmation email request failed."
    );

    return {
      status: "failed",
    };
  }
}
