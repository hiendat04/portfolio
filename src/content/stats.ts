export type Stat = {
  value: number;
  decimals?: number;
  suffix?: string;
  label: string;
};

export const stats: Stat[] = [
  { value: 11.7, decimals: 1, suffix: "x", label: "faster ETL pipeline" },
  { value: 80, suffix: "%", label: "smaller execution graph" },
  { value: 500, suffix: "K+", label: "transactions processed" },
  { value: 15, suffix: "+", label: "REST endpoints shipped" },
];
