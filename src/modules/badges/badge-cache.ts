/**
 * Cache key + TTL cho badge "chưa đọc" (notifications + announcements) của 1 user.
 *
 * TTL ngắn đóng vai trò "chặn polling dày": dù FE có poll mỗi vài giây thì DB chỉ
 * bị đếm tối đa 1 lần / TTL / user. Đánh đổi: badge "tăng" (có noti mới) trễ tối đa
 * ~TTL. Badge "giảm" (user đọc) được xử lý ngay bằng cách invalidate key này trong
 * các luồng markRead — xem NotificationsService / AnnouncementsService.
 *
 * Helper thuần (không phụ thuộc Nest module) nên notifications/announcements import
 * trực tiếp được mà không tạo vòng phụ thuộc với BadgesModule.
 */
export const BADGE_CACHE_TTL = 15; // giây

export const badgeCacheKey = (userId: string): string => `badge:${userId}`;
