import React, { useState } from 'react';
import { Card, Timeline, Button, Divider, Tag, Row, Col } from 'antd';
import { UserOutlined, CalendarOutlined } from '@ant-design/icons';
import SendComment from './SendComment'; // Your existing SendComment component
import { formatTanggal } from './FormatTanggalUmumIndo';
import { getStatusTag } from './StatusTag';

// Comments Component
export const CommentsSection = ({ comments = [], id, komentator, type }) => {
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
      <SendComment id={id} komentator={komentator} type={type}/>
      <Divider />
      <Timeline>
        {displayedComments.map((comment) => (
          <Timeline.Item color="blue" key={comment.id}>
            <p>
              <UserOutlined /> {comment.komentator}
              <br />
              <small>
                <CalendarOutlined /> {formatTanggal(comment.tanggal)}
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
export const ProgressSection: React.FC<ProgressSectionProps> = ({ progresses = [] }) => {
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
            color={progress.status === 'DITOLAK' ? 'red' : 'green'}
            key={progress.id}
          >
            <p>
              <UserOutlined /> {progress.role.nama}
              <br />
              <small>
                <CalendarOutlined /> {formatTanggal(progress.tanggal)}
              </small>
            </p>
            <p>
              Status:{' '}
              {getStatusTag(progress.status)}
            </p>
            {progress.keterangan && (
              <p>Catatan: {progress.keterangan}</p>)}
          </Timeline.Item>
        ))}
      </Timeline>
    </Card>
  );
};

// Main Component that combines both sections
export const LetterDetails = ({ suratMasuk }) => {
  return (
    <Row gutter={16}>
      <Col lg={12} md={24} sm={24}>
        <CommentsSection
          comments={suratMasuk?.komentars}
          id={suratMasuk?.id}
          komentator={suratMasuk?.mahasiswa.nim}
        />
      </Col>
      <Col lg={12} sm={24}>
        <ProgressSection progresses={suratMasuk?.progresses} />
      </Col>
    </Row>
  );
};

// Types for TypeScript support
interface Comment {
  id: number;
  komentator: string;
  komentar: string;
  tanggal: string;
}

interface Progress {
  id: number;
  status: string;
  keterangan: string;
  tanggal: string;
  role: {
    nama: string;
  };
}

interface SuratMasuk {
  id: number;
  komentars: Comment[];
  progresses: Progress[];
  mahasiswa: {
    nim: string;
  };
}

interface CommentsSectionProps {
  comments: Comment[];
  id: number;
  komentator: string;
}

interface ProgressSectionProps {
  progresses: Progress[];
}

interface LetterDetailsProps {
  suratMasuk: SuratMasuk;
}
