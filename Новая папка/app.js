document.addEventListener('DOMContentLoaded', () => {
  const filterContainer = document.getElementById('category-filters');
  const bookCards = Array.from(document.querySelectorAll('.book-card'));

  if (filterContainer && bookCards.length > 0) {
    const categories = ['Все', ...new Set(
      bookCards
        .map((card) => card.querySelector('.book-category')?.textContent.trim())
        .filter(Boolean)
    )];

    let activeCategory = 'Все';

    function applyFilter(selectedCategory) {
      activeCategory = selectedCategory;

      bookCards.forEach((card) => {
        const category = card.querySelector('.book-category')?.textContent.trim();
        const isMatch = selectedCategory === 'Все' || category === selectedCategory;
        card.style.display = isMatch ? '' : 'none';
      });

      filterContainer.querySelectorAll('button').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.category === selectedCategory);
      });
    }

    categories.forEach((category) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'filter-btn';
      button.dataset.category = category;
      button.textContent = category;

      button.addEventListener('click', () => {
        applyFilter(category);
      });

      filterContainer.appendChild(button);
    });

    applyFilter(activeCategory);
  }

  const modal = document.getElementById('summary-modal');
  const modalTitle = document.getElementById('summary-modal-title');
  const modalAuthor = modal?.querySelector('.summary-modal-author');
  const modalText = modal?.querySelector('.summary-modal-text');
  let lastFocusedButton = null;

  function openModal() {
    if (!modal) return;
    modal.hidden = false;
    document.body.classList.add('modal-open');
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    lastFocusedButton?.focus();
  }

  document.querySelectorAll('.book-summary-button, .featured-summary-button').forEach((button) => {
    button.addEventListener('click', async () => {
      const summaryPath = button.dataset.summary;
      if (!summaryPath || !modal || !modalTitle || !modalAuthor || !modalText) return;

      lastFocusedButton = button;
      modalTitle.textContent = button.textContent.trim();
      modalAuthor.textContent =
        button.dataset.author ||
        button.closest('.book-card')?.querySelector('.book-author')?.textContent.trim() ||
        '';
      modalText.textContent = 'Загружаем краткое содержание...';
      openModal();

      try {
        const response = await fetch(summaryPath);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const text = (await response.text()).trim();
        const lines = text.split(/\r?\n/).filter((line) => line.trim());

        if (lines.length < 3) {
          throw new Error('Неверный формат файла');
        }

        modalText.replaceChildren();
        lines.slice(2).forEach((line) => {
          if (line.trim().startsWith('Часть ')) {
            const heading = document.createElement('h3');
            heading.className = 'summary-part-title';
            heading.textContent = line.trim();
            modalText.appendChild(heading);
            return;
          }

          const paragraph = document.createElement('p');
          paragraph.textContent = line.trim();
          modalText.appendChild(paragraph);
        });
      } catch (error) {
        modalText.textContent = 'Не удалось загрузить краткое содержание.';
        console.error(error);
      }
    });
  });

  modal?.querySelectorAll('[data-summary-close]').forEach((element) => {
    element.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal && !modal.hidden) {
      closeModal();
    }
  });
});