export function calculateStats(transactions, userId) {
  const customerOrders = transactions.filter(
    (tx) => tx.consumerId === userId
  );

  const businessOrders = transactions.filter(
    (tx) => tx.providerId === userId
  );

  const completed = customerOrders.filter(
    (tx) => tx.status === "completed"
  );

  const pending = customerOrders.filter(
    (tx) => tx.status === "pending"
  );

  const upcoming = customerOrders.filter(
    (tx) =>
      tx.status === "confirmed" ||
      tx.status === "in_progress"
  );

  const cancelled = customerOrders.filter(
    (tx) => tx.status === "cancelled"
  );

  const packagesRescued = completed.reduce(
    (sum, tx) => sum + tx.quantity,
    0
  );

  const totalSpending = completed.reduce(
    (sum, tx) => sum + tx.totalPrice,
    0
  );

  const totalSavings = completed.reduce((sum, tx) => {
    const savings =
      tx.savings ??
      (tx.originalTotalPrice ?? tx.totalPrice) - tx.totalPrice;

    return sum + Math.max(0, savings);
  }, 0);

  const finishedOrders = completed.length + cancelled.length;

  const collectionRate = finishedOrders
    ? Math.round((completed.length / finishedOrders) * 100)
    : 0;

  const businessCompleted = businessOrders.filter(
    (tx) => tx.status === "completed"
  );

  const businessPending = businessOrders.filter(
    (tx) => tx.status === "pending"
  );

  const businessRevenue = businessCompleted.reduce(
    (sum, tx) => sum + tx.totalPrice,
    0
  );

  const packagesSold = businessCompleted.reduce(
    (sum, tx) => sum + tx.quantity,
    0
  );

  return {
    packagesRescued,
    totalSpending,
    totalSavings,
    collectionRate,
    pending,
    upcoming,
    completed,
    businessPending,
    businessCompleted,
    businessRevenue,
    packagesSold
  };
}