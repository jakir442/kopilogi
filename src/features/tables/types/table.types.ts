export type TableArea = "indoor" | "outdoor" | "vip";

export type TableStatus = "available" | "occupied" | "reserved" | "maintenance";

export type TableData = {
  _id: string;
  branchId: string;
  tableNumber: string;
  name: string;
  capacity: number;
  area: TableArea;
  description: string;
  amenities: string[];
  status: TableStatus;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export const TABLE_AREA_LABELS: Record<TableArea, string> = {
  indoor: "Indoor",
  outdoor: "Outdoor",
  vip: "VIP",
};
