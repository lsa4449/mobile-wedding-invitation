export const wedding = {
  groom: "김현구",
  bride: "이수아",
  dateText: "예식 날짜와 시간은 준비 중입니다",
  venue: "예식장은 준비 중입니다",
  address: "장소가 확정되면 안내드릴 예정입니다",
  phone: "",
  subway: "예식장 확정 후 안내 예정",
  parking: "예식장 확정 후 안내 예정",
  meal: "예식장 확정 후 안내 예정",
  mapUrl: "",
  accounts: [
    { role: "신랑", owner: "김현구", bank: "신한은행", number: "123-456-7899" },
    { role: "신부", owner: "이수아", bank: "신한은행", number: "123-456-7899" },
  ],
};

export const gallery = [
  ...Array.from({ length: 12 }, (_, index) => ({
    src: `/images/gallery-${index + 1}.webp`,
    alt: `신랑 신부 웨딩 사진 ${index + 1}`,
  })),
];
