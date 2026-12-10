export type UserRole = "USER" | "MERCHANT" | "ADMIN";
export type AuthProvider = "LOCAL" | "GOOGLE";
export type UserStatus = "ACTIVE" | "SUSPENDED" | "DELETED";
export type TokenType =
  | "EMAIL_VERIFICATION"
  | "PHONE_VERIFICATION"
  | "PASSWORD_RESET";

export type ChatMessageRole = "USER" | "ASSISTANT" | "SYSTEM";
export type MerchantVerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";
export type DocumentType =
  | "BUSINESS_REGISTRATION"
  | "TAX_DOCUMENT"
  | "IDENTITY"
  | "OTHER";
export type StoreStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";
export type ProductCondition = "NEW" | "USED" | "REFURBISHED";
export type ProductStatus = "ACTIVE" | "INACTIVE" | "ARCHIVED";

export type InventoryMovementType =
  | "PURCHASE"
  | "SALE"
  | "RETURN"
  | "ADJUSTMENT"
  | "TRANSFER_IN"
  | "TRANSFER_OUT"
  | "DAMAGED"
  | "EXPIRED"
  | "RESERVED"
  | "RELEASED";

export type DealType =
  | "FLASH_SALE"
  | "CLEARANCE"
  | "OVERSTOCK"
  | "SEASONAL"
  | "NEAR_EXPIRY"
  | "BUNDLE"
  | "QUANTITY"
  | "GROUP_BUY"
  | "LAST_PIECES"
  | "EXCLUSIVE";

export type DealStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "ACTIVE"
  | "PAUSED"
  | "SOLD_OUT"
  | "EXPIRED"
  | "REJECTED"
  | "CANCELLED";

export type CampaignStatus =
  | "DRAFT"
  | "SCHEDULED"
  | "ACTIVE"
  | "COMPLETED"
  | "CANCELLED";

export type CartStatus = "ACTIVE" | "CONVERTED" | "ABANDONED";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY_FOR_PICKUP"
  | "SHIPPED"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED"
  | "REFUNDED"
  | "FAILED";

export type ReservationStatus =
  | "PENDING"
  | "CONFIRMED"
  | "READY"
  | "COLLECTED"
  | "EXPIRED"
  | "CANCELLED"
  | "REJECTED";

export type FulfillmentMethod = "PICKUP" | "DELIVERY";

export type ShipmentStatus =
  | "PENDING"
  | "LABEL_CREATED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "FAILED"
  | "RETURNED"
  | "CANCELLED";

export type PaymentMethod = "CASH_ON_DELIVERY" | "CASH_AT_STORE" | "ONLINE";
export type PaymentStatus =
  | "PENDING"
  | "PROCESSING"
  | "PAID"
  | "FAILED"
  | "REFUNDED"
  | "PARTIALLY_REFUNDED";

export type RefundStatus =
  | "REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "PROCESSING"
  | "COMPLETED";

export type CommissionStatus =
  | "PENDING"
  | "INCLUDED_IN_PAYOUT"
  | "PAID"
  | "CANCELLED";

export type PayoutStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
export type MerchantSubscriptionStatus =
  | "ACTIVE"
  | "PAST_DUE"
  | "CANCELED"
  | "EXPIRED";
export type MerchantInvoiceStatus =
  | "DRAFT"
  | "ISSUED"
  | "PAID"
  | "OVERDUE"
  | "VOID";
export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

export type NotificationType =
  | "NEW_DEAL"
  | "PRICE_DROP"
  | "DEAL_ENDING"
  | "ORDER_UPDATE"
  | "RESERVATION_UPDATE"
  | "PAYMENT_UPDATE"
  | "AI_RECOMMENDATION"
  | "STOCK_ALERT"
  | "REVIEW_UPDATE"
  | "SYSTEM";

export type RecommendationType =
  | "DISCOUNT"
  | "BUNDLE"
  | "CAMPAIGN"
  | "STOCK_CLEARANCE"
  | "DEMAND_INSIGHT";
export type RecommendationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "APPLIED"
  | "EXPIRED";
export type ReportStatus = "PENDING" | "REVIEWING" | "RESOLVED" | "DISMISSED";
