import { useMemo } from "react";

export function usePagination({ currentPage, totalPages, siblingCount = 1 }) {
  // siblingCount: nombre de pages à afficher autour de la page courante
  // Ex: 1 => [1, ..., 4, 5, 6, ..., 20]
  return useMemo(() => {
    const DOTS = '...';
    if (totalPages <= 5 + siblingCount * 2) {
      // Affiche tout si peu de pages
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = [];
    const leftSibling = Math.max(currentPage - siblingCount, 1);
    const rightSibling = Math.min(currentPage + siblingCount, totalPages);
    // Toujours afficher la première page
    pages.push(1);
    if (leftSibling > 2) {
      pages.push(DOTS);
    }
    for (let i = leftSibling; i <= rightSibling; i++) {
      if (i !== 1 && i !== totalPages) {
        pages.push(i);
      }
    }
    if (rightSibling < totalPages - 1) {
      pages.push(DOTS);
    }
    // Toujours afficher la dernière page
    if (totalPages > 1) {
      pages.push(totalPages);
    }
    return pages;
  }, [currentPage, totalPages, siblingCount]);
}
