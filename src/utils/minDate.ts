export const minDate = new Date();
minDate.setDate(minDate.getDate() + 1);
export const minDateStr = minDate.toISOString().split("T")[0];

