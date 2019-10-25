import React from 'react'
import styled from '@emotion/styled'
import { Link } from 'gatsby'

const TitleLink = styled(Link)`
  color: #fff;

  &:active,
  &:hover {
    color: #fff;
  }
`;

interface HeaderProps {
  readonly title: string
}

export const Header = ({ title }: HeaderProps) => (
  <div>
    <h1>
      <TitleLink to="/">{title}</TitleLink>
    </h1>
  </div>
);
