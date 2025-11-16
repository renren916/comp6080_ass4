import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';

const POLLING_INTERVAL = 5000; // Poll every 5 seconds

function useNotifications(token, userEmail) {

  const [notifications, setNotifications] = useState(() => {
    if (!userEmail) return [];
    const stored = localStorage.getItem(`airbrb_notifications_${userEmail}`);
    return stored ? JSON.parse(stored) : [];
  });
  const [unreadCount, setUnreadCount] = useState(() => {
    if (!userEmail) return 0;
    const stored = localStorage.getItem(`airbrb_unread_count_${userEmail}`);
    return stored ? parseInt(stored, 10) : 0;
  });
  const previousBookingsRef = useRef(new Map());
  const myListingsRef = useRef([]);
  const isInitializedRef = useRef(false);
  const previousUserEmailRef = useRef(userEmail);

  // Update notifications when user changes
  useEffect(() => {
    if (userEmail && userEmail !== previousUserEmailRef.current) {
      // User changed, load new user's notifications
      const stored = localStorage.getItem(`airbrb_notifications_${userEmail}`);
      setNotifications(stored ? JSON.parse(stored) : []);
      
      const storedCount = localStorage.getItem(`airbrb_unread_count_${userEmail}`);
      setUnreadCount(storedCount ? parseInt(storedCount, 10) : 0);
      
      // Reset polling state for new user
      isInitializedRef.current = false;
      previousBookingsRef.current = new Map();
    } else if (!userEmail && previousUserEmailRef.current) {
      // User logged out, clear notifications
      setNotifications([]);
      setUnreadCount(0);
      isInitializedRef.current = false;
      previousBookingsRef.current = new Map();
    }
    
    previousUserEmailRef.current = userEmail;
  }, [userEmail]);

  const fetchNotifications = useCallback(async () => {
    if (!token || !userEmail) return;

    try {
      const [bookingsResponse, listingsResponse] = await Promise.all([
        axios.get('http://localhost:5005/bookings', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get('http://localhost:5005/listings'),
      ]);

      const allBookings = bookingsResponse.data.bookings;
      const allListings = listingsResponse.data.listings;
      const myListings = allListings.filter(
        listing => listing.owner === userEmail
      );
      myListingsRef.current = myListings;

      // Create a map for quick listing lookup
      const listingMap = new Map();
      allListings.forEach(listing => {
        listingMap.set(listing.id, listing.title);
      });

      const newNotifications = [];
      const currentBookings = new Map();

      allBookings.forEach(booking => {
        currentBookings.set(booking.id, booking);
        const previousBooking = previousBookingsRef.current.get(booking.id);

        const isMyListing = myListings.some(
          listing => listing.id === Number(booking.listingId)
        );
        const isMyBooking = booking.owner === userEmail;

        // Only create notification if this is not the first fetch AND booking is new/changed
        if (isInitializedRef.current) {
          const listingTitle = listingMap.get(Number(booking.listingId)) || 'Unknown Listing';

          if (isMyListing && !previousBooking && booking.status === 'pending') {
            newNotifications.push({
              id: `booking-${booking.id}-${Date.now()}`,
              bookingId: booking.id,
              type: 'NEW_BOOKING_REQUEST',
              message: `New booking request from ${booking.owner} for "${listingTitle}"`,
              timestamp: new Date().toISOString(),
              read: false,
              listingId: booking.listingId,
              listingTitle,
            });
          }

          if (isMyBooking && previousBooking) {
            if (
              previousBooking.status === 'pending' &&
              booking.status === 'accepted'
            ) {
              newNotifications.push({
                id: `booking-${booking.id}-accepted-${Date.now()}`,
                bookingId: booking.id,
                type: 'BOOKING_ACCEPTED',
                message: `Your booking request for "${listingTitle}" was accepted`,
                timestamp: new Date().toISOString(),
                read: false,
                listingId: booking.listingId,
                listingTitle,
              });
            } else if (
              previousBooking.status === 'pending' &&
              booking.status === 'declined'
            ) {
              newNotifications.push({
                id: `booking-${booking.id}-declined-${Date.now()}`,
                bookingId: booking.id,
                type: 'BOOKING_DECLINED',
                message: `Your booking request for "${listingTitle}" was declined`,
                timestamp: new Date().toISOString(),
                read: false,
                listingId: booking.listingId,
                listingTitle,
              });
            }
          }
        }
      });

      previousBookingsRef.current = currentBookings;
      
      // Mark as initialized after first fetch
      if (!isInitializedRef.current) {
        isInitializedRef.current = true;
      }

      if (newNotifications.length > 0) {
        const storageKey = `airbrb_notifications_${userEmail}`;
        const countKey = `airbrb_unread_count_${userEmail}`;
        setNotifications(prev => {
          const updated = [...newNotifications, ...prev];
          localStorage.setItem(storageKey, JSON.stringify(updated));
          return updated;
        });
        setUnreadCount(prev => {
          const newCount = prev + newNotifications.length;
          localStorage.setItem(countKey, newCount.toString());
          return newCount;
        });
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  }, [token, userEmail]);

  useEffect(() => {
    if (!token || !userEmail) return;

    fetchNotifications();

    const intervalId = setInterval(fetchNotifications, POLLING_INTERVAL);

    return () => clearInterval(intervalId);
  }, [token, userEmail, fetchNotifications]);

  const markAsRead = useCallback((notificationId) => {
    if (!userEmail) return;
    const storageKey = `airbrb_notifications_${userEmail}`;
    const countKey = `airbrb_unread_count_${userEmail}`;
    setNotifications(prev => {
      const updated = prev.map(notif =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      );
      localStorage.setItem(storageKey, JSON.stringify(updated));
      return updated;
    });
    setUnreadCount(prev => {
      const newCount = Math.max(0, prev - 1);
      localStorage.setItem(countKey, newCount.toString());
      return newCount;
    });
  }, [userEmail]);

  const markAllAsRead = useCallback(() => {
    if (!userEmail) return;
    const storageKey = `airbrb_notifications_${userEmail}`;
    const countKey = `airbrb_unread_count_${userEmail}`;
    setNotifications(prev => {
      const updated = prev.map(notif => ({ ...notif, read: true }));
      localStorage.setItem(storageKey, JSON.stringify(updated));
      return updated;
    });
    setUnreadCount(0);
    localStorage.setItem(countKey, '0');
  }, [userEmail]);

  const clearNotification = useCallback((notificationId) => {
    if (!userEmail) return;
    const storageKey = `airbrb_notifications_${userEmail}`;
    const countKey = `airbrb_unread_count_${userEmail}`;
    setNotifications(prev => {
      const notif = prev.find(n => n.id === notificationId);
      if (notif && !notif.read) {
        setUnreadCount(count => {
          const newCount = Math.max(0, count - 1);
          localStorage.setItem(countKey, newCount.toString());
          return newCount;
        });
      }
      const updated = prev.filter(n => n.id !== notificationId);
      localStorage.setItem(storageKey, JSON.stringify(updated));
      return updated;
    });
  }, [userEmail]);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotification,
  };
}

export default useNotifications;
