import { Schema, Types, model, models, type InferSchemaType } from "mongoose";

const tableSchema = new Schema(
  {
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },

    tableNumber: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },

    name: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    capacity: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },

    area: {
      type: String,
      enum: ["indoor", "outdoor", "vip"],
      required: true,
      default: "indoor",
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    amenities: {
      type: [String],
      default: [],
    },

    status: {
      type: String,
      enum: ["available", "occupied", "reserved", "maintenance"],
      default: "available",
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

// Nomor meja unik berdasarkan cabang dan area.
tableSchema.index({ branchId: 1, area: 1, tableNumber: 1 }, { unique: true });

export type TableDocument = InferSchemaType<typeof tableSchema> & {
  _id: Types.ObjectId;
};

export const Table = models.Table || model("Table", tableSchema);
