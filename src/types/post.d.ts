interface Author {
  _id: string;
  profileImage: string;
  nickname: string;
}

interface Comments {
  _id: string;
  content: string;
  author: Author;
  createdAt: Date;
}

interface Post {
  _id: string;
  title: string;
  category: string;
  thumbnail: string;
  content: string;
  author: Author;
  comments: Comments[];
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

interface Pagination {
  totalCount: number;
  currentPage: number;
  perPage: number;
  maxPage: number;
}
