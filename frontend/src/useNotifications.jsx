import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';

const POLLING_INTERVAL = 5000; // Poll every 5 seconds

function useNotifications(token, userEmail) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const previousBookingsRef = useRef(new Map());
  const myListingsRef = useRef([]);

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
      const myListings = listingsResponse.data.listings.filter(
        listing => listing.owner === userEmail
      );
      myListingsRef.current = myListings;

      const newNotifications = [];
      const currentBookings = new Map();

      allBookings.forEach(booking => {
        currentBookings.set(booking.id, booking);
        const previousBooking = previousBookingsRef.current.get(booking.id);

        const isMyListing = myListings.some(
          listing => listing.id === Number(booking.listingId)
        );
        const isMyBooking = booking.owner === userEmail;

        if (isMyListing && !previousBooking && booking.status === 'pending') {
          newNotifications.push({
            id: `booking-${booking.id}-${Date.now()}`,
            bookingId: booking.id,
            type: 'NEW_BOOKING_REQUEST',
            message: `New booking request from ${booking.owner}`,
            timestamp: new Date().toISOString(),
            read: false,
            listingId: booking.listingId,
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
              message: `Your booking request was accepted`,
              timestamp: new Date().toISOString(),
              read: false,
              listingId: booking.listingId,
            });
          } else if (
            previousBooking.status === 'pending' &&
            booking.status === 'declined'
          ) {
            newNotifications.push({
              id: `booking-${booking.id}-declined-${Date.now()}`,
              bookingId: booking.id,
              type: 'BOOKING_DECLINED',
              message: `Your booking request was declined`,
              timestamp: new Date().toISOString(),
              read: false,
              listingId: booking.listingId,
            });
          }
        }
      });

      previousBookingsRef.current = currentBookings;

      if (newNotifications.length > 0) {
        setNotifications(prev => [...newNotifications, ...prev]);
        setUnreadCount(prev => prev + newNotifications.length);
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
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
    setUnreadCount(0);
  }, []);

  const clearNotification = useCallback((notificationId) => {
    setNotifications(prev => {
      const notif = prev.find(n => n.id === notificationId);
      if (notif && !notif.read) {
        setUnreadCount(count => Math.max(0, count - 1));
      }
      return prev.filter(n => n.id !== notificationId);
    });
  }, []);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotification,
  };
}

export default useNotifications;
