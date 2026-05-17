import type { Response } from "express";
import { prisma } from "../../lib/prisma.js";
import type { AuthenticatedRequest } from "../../types/auth.js";
import { ApiError } from "../../utils/api-error.js";
import { sanitizeUser } from "../../utils/sanitize-user.js";

const MAX_MESSAGE_LENGTH = 2000;

async function resolveContact(currentUserId: string, currentRole: "USER" | "EMPLOYER" | "ADMIN", contactId: string) {
  if (!contactId) {
    throw new ApiError(400, "Contact id is required");
  }

  if (contactId === currentUserId) {
    throw new ApiError(400, "You cannot open a chat with yourself");
  }

  const contact = await prisma.user.findUnique({
    where: { id: contactId }
  });

  if (!contact) {
    throw new ApiError(404, "Contact not found");
  }

  const isAllowed =
    currentRole === "ADMIN" ? contact.role !== "ADMIN" : contact.role === "ADMIN";

  if (!isAllowed) {
    throw new ApiError(403, "Chat is only available between administrators and platform users");
  }

  return contact;
}

export const chatController = {
  async contacts(req: AuthenticatedRequest, res: Response) {
    const currentUser = req.user!;
    const isAdmin = currentUser.role === "ADMIN";

    const contacts = await prisma.user.findMany({
      where: isAdmin
        ? {
            id: { not: currentUser.id },
            role: { not: "ADMIN" }
          }
        : {
            role: "ADMIN"
          },
      orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }]
    });

    const contactIds = contacts.map((contact) => contact.id);

    const messages = contactIds.length
      ? await prisma.supportMessage.findMany({
          where: {
            OR: [
              {
                senderId: currentUser.id,
                recipientId: { in: contactIds }
              },
              {
                senderId: { in: contactIds },
                recipientId: currentUser.id
              }
            ]
          },
          orderBy: { createdAt: "desc" }
        })
      : [];

    const latestMessageByContact = new Map<string, (typeof messages)[number]>();
    const unreadCountByContact = new Map<string, number>();

    for (const message of messages) {
      const contactId =
        message.senderId === currentUser.id ? message.recipientId : message.senderId;

      if (!latestMessageByContact.has(contactId)) {
        latestMessageByContact.set(contactId, message);
      }

      if (message.recipientId === currentUser.id && !message.readAt) {
        unreadCountByContact.set(contactId, (unreadCountByContact.get(contactId) || 0) + 1);
      }
    }

    res.json(
      contacts.map((contact) => ({
        user: sanitizeUser(contact),
        latestMessage: latestMessageByContact.get(contact.id) || null,
        unreadCount: unreadCountByContact.get(contact.id) || 0
      }))
    );
  },

  async thread(req: AuthenticatedRequest, res: Response) {
    const currentUser = req.user!;
    const contact = await resolveContact(currentUser.id, currentUser.role, req.params.contactId);

    await prisma.supportMessage.updateMany({
      where: {
        senderId: contact.id,
        recipientId: currentUser.id,
        readAt: null
      },
      data: {
        readAt: new Date()
      }
    });

    const messages = await prisma.supportMessage.findMany({
      where: {
        OR: [
          {
            senderId: currentUser.id,
            recipientId: contact.id
          },
          {
            senderId: contact.id,
            recipientId: currentUser.id
          }
        ]
      },
      include: {
        sender: true,
        recipient: true
      },
      orderBy: { createdAt: "asc" },
      take: 200
    });

    res.json({
      contact: sanitizeUser(contact),
      messages: messages.map((message) => ({
        ...message,
        sender: sanitizeUser(message.sender),
        recipient: sanitizeUser(message.recipient)
      }))
    });
  },

  async send(req: AuthenticatedRequest, res: Response) {
    const currentUser = req.user!;
    const contact = await resolveContact(currentUser.id, currentUser.role, req.params.contactId);
    const content = typeof req.body.content === "string" ? req.body.content.trim() : "";

    if (!content) {
      throw new ApiError(400, "Message cannot be empty");
    }

    if (content.length > MAX_MESSAGE_LENGTH) {
      throw new ApiError(400, "Message is too long");
    }

    const message = await prisma.supportMessage.create({
      data: {
        senderId: currentUser.id,
        recipientId: contact.id,
        content
      },
      include: {
        sender: true,
        recipient: true
      }
    });

    res.status(201).json({
      ...message,
      sender: sanitizeUser(message.sender),
      recipient: sanitizeUser(message.recipient)
    });
  }
};
