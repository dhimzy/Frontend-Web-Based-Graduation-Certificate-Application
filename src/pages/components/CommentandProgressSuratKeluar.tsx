import React, { useState } from 'react';
import { Card, Timeline, Button, Divider, Tag, Row, Col } from 'antd';
import { UserOutlined, CalendarOutlined } from '@ant-design/icons';
import SendComment from './SendComment'; // Your existing SendComment component

// Comments Component
export const CommentsSectionSuratKeluar = ({ comments = [], id, komentator }) => {
  const [showAllComments, setShowAllComments] = useState(false);

  const toggleShowAllComments = () => {
    setShowAllComments(!showAllComments);
  };

  const displayedComments = showAllComments ? comments : comments.slice(0, 1);

  return (
    <Card
      title="Komentar"
      className="mb-6"
      extra={
        comments.length > 1 && (
          <Button onClick={toggleShowAllComments}>
            {showAllComments ? 'Show Less' : 'Show All'}
          </Button>
        )
      }
    >
      <SendComment id={id} komentator={komentator} />
      <Divider />
      <Timeline>
        {displayedComments.map((comment) => (
          <Timeline.Item color="blue" key={comment.id}>
            <p>
              <UserOutlined /> {comment.komentator}
              <br />
              <small>
                <CalendarOutlined /> {comment.tanggal}
              </small>
            </p>
            <p>{comment.komentar}</p>
          </Timeline.Item>
        ))}
      </Timeline>
    </Card>
  );
};

// Progress Component
export const ProgressSectionSuratKeluar = ({ progresses = [] }) => {
  const [showAllProgress, setShowAllProgress] = useState(false);

  const toggleShowAllProgress = () => {
    setShowAllProgress(!showAllProgress);
  };

  const displayedProgress = showAllProgress ? progresses : progresses.slice(0, 1);

  return (
    <Card
      title="Riwayat Surat"
      className="mb-6"
      extra={
        progresses.length > 1 && (
          <Button onClick={toggleShowAllProgress}>
            {showAllProgress ? 'Show Less' : 'Show All'}
          </Button>
        )
      }
    >
      <Timeline>
        {displayedProgress.map((progress) => (
          <Timeline.Item
            color={progress.status === 'DITOLAK' ? 'red' : 'blue'}
            key={progress.id}
          >
            <p>
              <UserOutlined /> {progress.roleId}
              <br />
              <small>
                <CalendarOutlined /> {progress.tanggal}
              </small>
            </p>
            <p>
              Status:{' '}
              <Tag color={progress.status === 'DITOLAK' ? 'error' : 'processing'}>
                {progress.status}
              </Tag>
            </p>
            <p>Catatan: {progress.keterangan}</p>
          </Timeline.Item>
        ))}
      </Timeline>
    </Card>
  );
};
