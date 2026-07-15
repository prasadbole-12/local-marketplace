import React, { useEffect, useState } from 'react';
import { Container, Card, CardContent, Typography, List, ListItem, ListItemText, Chip, Button, Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { notificationService } from '../services/notificationService';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await notificationService.getNotifications();
      setNotifications(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const markAllRead = async () => {
    await notificationService.markAllAsRead();
    load();
  };

  const markRead = async (id) => {
    await notificationService.markAsRead(id);
    load();
  };

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" fontWeight={700}>Notifications</Typography>
        <Button onClick={markAllRead}>Mark all as read</Button>
      </Box>
      <Card>
        <CardContent>
          {!loading && notifications.length === 0 && (
            <Typography color="text.secondary">You&apos;re all caught up — no notifications yet.</Typography>
          )}
          <List>
            {notifications.map((n) => (
              <ListItem
                key={n._id} divider button={!!n.link} component={n.link ? RouterLink : 'div'} to={n.link}
                onClick={() => !n.isRead && markRead(n._id)}
                sx={{ bgcolor: n.isRead ? 'transparent' : 'rgba(46,134,171,0.06)' }}
              >
                <ListItemText
                  primary={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {n.title} {!n.isRead && <Chip size="small" label="New" color="primary" />}
                  </Box>}
                  secondary={<>{n.message} <br /><Typography variant="caption" color="text.secondary">{new Date(n.createdAt).toLocaleString()}</Typography></>}
                />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    </Container>
  );
};

export default Notifications;
