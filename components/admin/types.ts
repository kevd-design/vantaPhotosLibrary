export type ImageRow = {
  id: string;
  categoryId: string;
  slot: string;
  slug: string;
  searchTerm: string;
  tier: "A" | "B";
  engine: string;
  pexelsId: string | null;
  creditBy: string | null;
  creditByUrl: string | null;
  creditUrl: string | null;
  filePath: string | null;
  flagReason: string | null;
  sortOrder: number;
};

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  images: ImageRow[];
};

export type ImageFormValues = {
  slot: string;
  searchTerm: string;
  tier: "A" | "B";
  pexelsId: string;
  creditBy: string;
  creditByUrl: string;
  creditUrl: string;
  filePath: string;
};

export const emptyImageForm: ImageFormValues = {
  slot: "",
  searchTerm: "",
  tier: "A",
  pexelsId: "",
  creditBy: "",
  creditByUrl: "",
  creditUrl: "",
  filePath: "",
};
