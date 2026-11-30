export const formatPrice = (amount: number) =>
  `৳${Math.round(amount).toLocaleString('en-BD')}`;

export const formatDate = (date: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  }).format(new Date(date));

export const orderLabel = (id: string) => `#${id}`;

export const getImage = (file: string) => `/images/${file}.jpg`;

export const divisionDelivery = (division: string) => division === 'Dhaka' ? 80 : 140;
