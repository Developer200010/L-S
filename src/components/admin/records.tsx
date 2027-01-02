"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, type ReactNode } from "react";
import { FilesField } from "@/components/site/files-field";
import { TimePicker } from "@/components/site/time-picker";
import { ActionForm } from "@/components/ui/action-form";
import { Field, PhoneField, Select, TextArea } from "@/components/ui/fields";
import { Icon } from "@/components/ui/icon";
import { PAYMENT_METHODS, SERVICES } from "@/lib/site";
import { BOOKING_LABELS, DOCUMENT_LABELS, MESSAGE_LABELS, PAYMENT_LABELS } from "@/lib/statuses";
import {
  addBooking,
  addClient,
  addDocument,
  addMessage,
  addPayment,
  deleteBooking,
  deleteClient,
  deleteDocument,
  deleteFile,
  deleteMessage,
  deletePayment,
  editBooking,
  editClient,
  editDocument,
  editMessage,
  editPayment,
} from "@/server/actions/records";
import type { FormAction } from "@/types/forms";
import { ConfirmButton } from "./confirm-button";
import { HoverLink } from "./hover-link";
import { Details, ICON_BUTTON, PanelButton } from "./panel-button";
import type { BookingData, ClientData, DocumentData, MessageData, PaymentData } from "./record-data";

/** The client a new record is for, when it is added from that client's page. */
type ForClient = { client?: { id: string; name: string } };

const Row = ({ children }: { children: ReactNode }) => <div className="flex gap-2">{children}</div>;

/** A form in a panel, which closes once it is saved. */
function PanelForm({
  action,
  id,
  close,
  children,
}: {
  action: FormAction;
  /** The record being edited. Leave it out to add a new one. */
  id?: string;
  close: () => void;
  children: ReactNode;
}) {
  const save: FormAction = async (state, data) => {
    try {
      const result = await action(state, data);
      if (result.ok) close();
      return result;
    } catch (error) {
      unstable_rethrow(error);
      return { message: "That did not save. Please try again." };
    }
  };
  return (
    <ActionForm action={save} submitLabel={id ? "Save changes" : "Add"} submitIcon={id ? "save" : "plus"}>
      {id && <input type="hidden" name="id" value={id} />}
      {children}
    </ActionForm>
  );
}

function PersonInputs({ person, hint }: { person?: { name: string; email: string; phone: string }; hint?: string }) {
  return (
    <>
      <Field label="Full name" name="name" icon="user" defaultValue={person?.name} autoComplete="off" maxLength={120} required />
      <Field label="Email" name="email" icon="mail" type="email" check="email" defaultValue={person?.email} autoComplete="off" maxLength={200} hint={hint} required />
      <PhoneField label="Phone" defaultValue={person?.phone} />
    </>
  );
}

function ClientInputs({ client }: ForClient) {
  if (!client) return <PersonInputs hint="If a client already has this email, this is added to their record." />;
  return (
    <p>
      <input type="hidden" name="client" value={client.id} />
      <span className="label">Client</span>
      {client.name}
    </p>
  );
}

function Choice({
  label,
  name,
  options,
  value,
}: {
  label: string;
  name: string;
  options: [value: string, text: string][];
  /** Leave it out to make people choose. */
  value?: string;
}) {
  return (
    <Select label={label} name={name} defaultValue={value ?? ""} required missing={`Please choose: ${label.toLowerCase()}.`}>
      {value === undefined && <option value="">Choose one</option>}
      {options.map(([id, text]) => (
        <option key={id} value={id}>
          {text}
        </option>
      ))}
    </Select>
  );
}

const SERVICE_OPTIONS = SERVICES.map((s): [string, string] => [s.id, s.name]);
const METHOD_OPTIONS = PAYMENT_METHODS.map((m): [string, string] => [m.id, m.name]);

// Bookings

function BookingInputs({ booking }: { booking?: BookingData }) {
  const [hours, setHours] = useState(booking?.hours ?? 1);
  const [moving, setMoving] = useState(!booking);
  return (
    <>
      <Choice label="Service" name="service" options={SERVICE_OPTIONS} value={booking?.service} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Choice label="Where" name="mode" options={[["in-person", "At the office"], ["online", "Online"]]} value={booking?.mode ?? "in-person"} />
        <Select label="Length" name="hours" value={hours} onChange={(event) => setHours(Number(event.target.value))}>
          <option value={1}>1 hour</option>
          <option value={2}>2 hours</option>
        </Select>
      </div>
      <div>
        <span className="label">Date and time</span>
        {booking && (
          <p className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
            {booking.when}
            <button type="button" className="link" onClick={() => setMoving(!moving)}>
              {moving ? "Keep this time" : "Change time"}
            </button>
          </p>
        )}
        {moving && (
          <div className="[&_fieldset>div]:grid-cols-2">
            <TimePicker key={hours} hours={hours} token={booking?.token} />
          </div>
        )}
      </div>
      {booking && <Choice label="Status" name="status" options={Object.entries(BOOKING_LABELS)} value={booking.status} />}
      <TextArea label="Notes" name="notes" defaultValue={booking?.notes} maxLength={1000} />
    </>
  );
}

export function AddBooking({ client }: ForClient) {
  return (
    <PanelButton icon="plus" label="Add a booking" title="Add a booking" text="Add booking">
      {(close) => (
        <PanelForm action={addBooking} close={close}>
          <ClientInputs client={client} />
          <BookingInputs />
        </PanelForm>
      )}
    </PanelButton>
  );
}

export function BookingActions({ booking }: { booking: BookingData }) {
  const about = `the booking for ${booking.name}`;
  return (
    <Row>
      <PanelButton icon="eye" label={`View ${about}`} title={booking.name}>
        {() => <Details items={booking.details} />}
      </PanelButton>
      <PanelButton icon="pencil" label={`Edit ${about}`} title="Edit booking">
        {(close) => (
          <PanelForm action={editBooking} id={booking.id} close={close}>
            <p className="font-semibold">{booking.name}</p>
            <BookingInputs booking={booking} />
          </PanelForm>
        )}
      </PanelButton>
      <ConfirmButton
        label={`Delete ${about}`}
        title="Delete this booking?"
        subject={`${booking.name}, ${booking.when}`}
        confirmLabel="Yes, delete"
        action={() => deleteBooking(booking.id)}
      >
        This cannot be undone, and the time opens up again. To keep a record of it, set its status to Cancelled instead.
      </ConfirmButton>
    </Row>
  );
}

// Payments

function PaymentInputs({ payment }: { payment?: PaymentData }) {
  return (
    <>
      <Field label="Amount ($)" name="amount" icon="cash" type="number" min={0} step="0.01" defaultValue={payment?.amount} required />
      <Choice label="Payment method" name="method" options={METHOD_OPTIONS} value={payment?.method} />
      <Choice label="Status" name="status" options={Object.entries(PAYMENT_LABELS)} value={payment?.status ?? "pending"} />
    </>
  );
}

export function AddPayment({ client }: ForClient) {
  return (
    <PanelButton icon="plus" label="Add a payment" title="Add a payment" text="Add payment">
      {(close) => (
        <PanelForm action={addPayment} close={close}>
          <ClientInputs client={client} />
          <PaymentInputs />
        </PanelForm>
      )}
    </PanelButton>
  );
}

export function PaymentActions({ payment }: { payment: PaymentData }) {
  const about = `the payment from ${payment.name}`;
  return (
    <Row>
      <PanelButton icon="eye" label={`View ${about}`} title={payment.name}>
        {() => <Details items={payment.details} />}
      </PanelButton>
      <PanelButton icon="pencil" label={`Edit ${about}`} title="Edit payment">
        {(close) => (
          <PanelForm action={editPayment} id={payment.id} close={close}>
            <p className="font-semibold">{payment.name}</p>
            <PaymentInputs payment={payment} />
          </PanelForm>
        )}
      </PanelButton>
      <ConfirmButton
        label={`Delete ${about}`}
        title="Delete this payment?"
        subject={`${payment.name}, ${payment.amountText}`}
        confirmLabel="Yes, delete"
        action={() => deletePayment(payment.id)}
      >
        This cannot be undone. A paid fee also leaves your reports.
      </ConfirmButton>
    </Row>
  );
}

// Documents

function DocumentInputs({ request }: { request?: DocumentData }) {
  return (
    <>
      <Choice label="Service" name="service" options={SERVICE_OPTIONS} value={request?.service} />
      <Choice label="Status" name="status" options={Object.entries(DOCUMENT_LABELS)} value={request?.status ?? "requested"} />
      <FilesField label={request ? "Add more files (optional)" : "Files (optional)"} optional />
    </>
  );
}

export function AddDocument({ client }: ForClient) {
  return (
    <PanelButton icon="plus" label="Add a document request" title="Add documents" text="Add documents">
      {(close) => (
        <PanelForm action={addDocument} close={close}>
          <ClientInputs client={client} />
          <DocumentInputs />
        </PanelForm>
      )}
    </PanelButton>
  );
}

export function DocumentActions({ request }: { request: DocumentData }) {
  const about = `the documents from ${request.name}`;
  const count = request.files.length;
  return (
    <Row>
      <PanelButton icon="eye" label={`View ${about}`} title={request.name}>
        {() => (
          <>
            <Details items={request.details} />
            <h3 className="mt-6 mb-2 border-t border-line pt-5">Files</h3>
            {count ? (
              <ul className="divide-y divide-line">
                {request.files.map((file) => (
                  <li key={file.id} className="flex items-center justify-between gap-4 py-2.5">
                    <a href={`/api/documents/${file.id}`} download className="link min-w-0 break-words">
                      {file.name}
                    </a>
                    <ConfirmButton
                      label={`Delete ${file.name}`}
                      title="Delete this file?"
                      subject={file.name}
                      confirmLabel="Yes, delete"
                      action={() => deleteFile(file.id)}
                    >
                      This cannot be undone. Download it first if you need a copy.
                    </ConfirmButton>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No files are saved here.</p>
            )}
          </>
        )}
      </PanelButton>
      <PanelButton icon="pencil" label={`Edit ${about}`} title="Edit documents">
        {(close) => (
          <PanelForm action={editDocument} id={request.id} close={close}>
            <p className="font-semibold">{request.name}</p>
            <DocumentInputs request={request} />
          </PanelForm>
        )}
      </PanelButton>
      <ConfirmButton
        label={`Delete ${about}`}
        title="Delete this request?"
        subject={`${request.name}, ${request.serviceText}`}
        confirmLabel="Yes, delete"
        action={() => deleteDocument(request.id)}
      >
        {count ? `Its ${count === 1 ? "file is" : `${count} files are`} deleted too. ` : ""}This cannot be undone.
      </ConfirmButton>
    </Row>
  );
}

// Messages

function MessageInputs({ message }: { message?: MessageData }) {
  return (
    <>
      <PersonInputs person={message} />
      <TextArea label="Message" name="message" rows={6} defaultValue={message?.message} maxLength={3000} required />
      <Choice label="Status" name="status" options={Object.entries(MESSAGE_LABELS)} value={message?.status ?? "new"} />
    </>
  );
}

export function AddMessage() {
  return (
    <PanelButton icon="plus" label="Add a message" title="Add a message" text="Add message">
      {(close) => (
        <PanelForm action={addMessage} close={close}>
          <MessageInputs />
        </PanelForm>
      )}
    </PanelButton>
  );
}

export function MessageActions({ message }: { message: MessageData }) {
  const about = `the message from ${message.name}`;
  return (
    <Row>
      <PanelButton icon="eye" label={`View ${about}`} title={message.name}>
        {() => <Details items={message.details} />}
      </PanelButton>
      <PanelButton icon="pencil" label={`Edit ${about}`} title="Edit message">
        {(close) => (
          <PanelForm action={editMessage} id={message.id} close={close}>
            <MessageInputs message={message} />
          </PanelForm>
        )}
      </PanelButton>
      <ConfirmButton
        label={`Delete ${about}`}
        title="Delete this message?"
        subject={message.name}
        confirmLabel="Yes, delete"
        action={() => deleteMessage(message.id)}
      >
        This cannot be undone.
      </ConfirmButton>
    </Row>
  );
}

// Clients

export function ClientInputsFull({ client }: { client?: ClientData }) {
  return (
    <>
      <PersonInputs person={client} />
      <TextArea
        label="Private notes"
        name="notes"
        defaultValue={client?.notes}
        rows={6}
        maxLength={5000}
        hint="Do not store Social Security or bank account numbers here."
      />
    </>
  );
}

export function AddClient() {
  return (
    <PanelButton icon="plus" label="Add a client" title="Add a client" text="Add client">
      {(close) => (
        <PanelForm action={addClient} close={close}>
          <ClientInputsFull />
        </PanelForm>
      )}
    </PanelButton>
  );
}

export function ClientActions({ client }: { client: ClientData }) {
  return (
    <Row>
      <HoverLink href={`/admin/clients/${client.id}`} aria-label={`View ${client.name}`} title={`View ${client.name}`} className={ICON_BUTTON}>
        <Icon name="eye" />
      </HoverLink>
      <PanelButton icon="pencil" label={`Edit ${client.name}`} title="Edit client">
        {(close) => (
          <PanelForm action={editClient} id={client.id} close={close}>
            <ClientInputsFull client={client} />
          </PanelForm>
        )}
      </PanelButton>
      <ConfirmButton
        label={`Delete ${client.name}`}
        title="Delete this client?"
        subject={client.name}
        confirmLabel="Yes, delete"
        action={() => deleteClient(client.id)}
      >
        This cannot be undone. Their bookings, payments and documents must be deleted first.
      </ConfirmButton>
    </Row>
  );
}
