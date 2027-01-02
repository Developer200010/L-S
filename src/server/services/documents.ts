import type { QueryFilter, Types } from "mongoose";
import { ClientFile, DocumentRequest, type IDocumentRequest } from "@/server/models/request";

export type DocumentRequestWithFiles = IDocumentRequest & {
  _id: Types.ObjectId;
  files: { _id: Types.ObjectId; name: string }[];
};

/** The newest requests and the names of their files, without the files themselves, in one trip to the database. */
export const findDocumentRequests = (match: QueryFilter<IDocumentRequest>, { skip = 0, limit = 200 } = {}) =>
  DocumentRequest.aggregate<DocumentRequestWithFiles>([
    { $match: match },
    { $sort: { createdAt: -1 } },
    { $skip: skip },
    { $limit: limit },
    {
      $lookup: {
        from: ClientFile.collection.name,
        localField: "_id",
        foreignField: "request",
        pipeline: [{ $project: { name: 1 } }],
        as: "files",
      },
    },
  ]);
