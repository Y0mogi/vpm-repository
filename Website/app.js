import { baseLayerLuminance, StandardLuminance } from 'https://unpkg.com/@fluentui/web-components@2.6.1';

const LISTING_URL = new URL('index.json', window.location.href).href;
let listingDataPromise;

const getListingData = () => {
  listingDataPromise ??= fetch(LISTING_URL)
    .then(response => {
      if (!response.ok) throw new Error(`Listing request failed: ${response.status}`);
      return response.json();
    });
  return listingDataPromise;
}

const setExternalLink = (anchor, value) => {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Unsupported URL protocol');
    anchor.href = url.href;
  } catch {
    anchor.removeAttribute('href');
  }
}

const setTheme = () => {
  baseLayerLuminance.setValueFor(document.documentElement, StandardLuminance.DarkMode);
}

const showCopyFeedback = (button) => {
  const originalLabel = button.getAttribute('aria-label');
  const copyStatus = document.getElementById('copyStatus');
  button.appearance = 'accent';
  button.setAttribute('aria-label', 'コピーしました');
  copyStatus.textContent = 'リポジトリURLをコピーしました。';
  setTimeout(() => {
    button.appearance = 'neutral';
    if (originalLabel) button.setAttribute('aria-label', originalLabel);
    copyStatus.textContent = '';
  }, 1000);
}

const copyFieldValue = async (field, button) => {
  field.select();
  try {
    await navigator.clipboard.writeText(field.value);
    showCopyFeedback(button);
  } catch {
    document.getElementById('copyStatus').textContent = '自動コピーできませんでした。URLを選択しました。';
  }
}

(() => {
  setTheme();

  const packageGrid = document.getElementById('packageGrid');
  const packageRows = packageGrid.querySelectorAll('fluent-data-grid-row[data-package-id]');
  const packageSummary = document.getElementById('packageSummary');
  const emptyState = document.getElementById('emptyState');
  const packagesContainer = document.querySelector('.packages');
  const searchBlock = document.querySelector('.searchBlock');

  if (packageRows.length === 0) {
    packageSummary.textContent = '公開準備中';
    emptyState.hidden = false;
    packagesContainer.hidden = true;
    searchBlock.hidden = true;
  } else {
    packageSummary.textContent = `${packageRows.length}件のパッケージを公開中`;
  }

  const searchInput = document.getElementById('searchInput');
  const searchControl = searchInput.shadowRoot?.querySelector('input') ?? searchInput;
  searchControl.addEventListener('input', ({ currentTarget: { value = '' }}) => {
    const items = packageGrid.querySelectorAll('fluent-data-grid-row[data-package-id]');
    let visibleCount = 0;
    items.forEach(item => {
      if (value === '') {
        item.hidden = false;
        visibleCount += 1;
        return;
      }
      if (
        item.dataset?.packageName?.toLowerCase()?.includes(value.toLowerCase()) ||
        item.dataset?.packageId?.toLowerCase()?.includes(value.toLowerCase())
      ) {
        item.hidden = false;
        visibleCount += 1;
      } else {
        item.hidden = true;
      }
    });
    packageSummary.textContent = value
      ? `${items.length}件中 ${visibleCount}件を表示`
      : `${items.length}件のパッケージを公開中`;
  });

  const urlBarHelpButton = document.getElementById('urlBarHelp');
  const addListingToVccHelp = document.getElementById('addListingToVccHelp');
  urlBarHelpButton.addEventListener('click', () => {
    addListingToVccHelp.hidden = false;
  });
  const addListingToVccHelpClose = document.getElementById('addListingToVccHelpClose');
  addListingToVccHelpClose.addEventListener('click', () => {
    addListingToVccHelp.hidden = true;
  });

  const vccListingInfoUrlFieldCopy = document.getElementById('vccListingInfoUrlFieldCopy');
  vccListingInfoUrlFieldCopy.addEventListener('click', async () => {
    const vccUrlField = document.getElementById('vccListingInfoUrlField');
    await copyFieldValue(vccUrlField, vccListingInfoUrlFieldCopy);
  });

  const vccAddRepoButton = document.getElementById('vccAddRepoButton');
  vccAddRepoButton.addEventListener('click', () => window.location.assign(`vcc://vpm/addRepo?url=${encodeURIComponent(LISTING_URL)}`));

  const vccUrlFieldCopy = document.getElementById('vccUrlFieldCopy');
  vccUrlFieldCopy.addEventListener('click', async () => {
    const vccUrlField = document.getElementById('vccUrlField');
    await copyFieldValue(vccUrlField, vccUrlFieldCopy);
  });

  const rowMoreMenu = document.getElementById('rowMoreMenu');
  const downloadLink = document.getElementById('rowMoreMenuDownload');
  let activeMenuButton = null;
  const closeRowMoreMenu = ({ restoreFocus = false } = {}) => {
    const menuButton = activeMenuButton;
    rowMoreMenu.hidden = true;
    activeMenuButton?.setAttribute('aria-expanded', 'false');
    activeMenuButton = null;
    document.removeEventListener('click', hideRowMoreMenu);
    if (restoreFocus) queueMicrotask(() => menuButton?.focus());
  }
  const hideRowMoreMenu = e => {
    if (rowMoreMenu.contains(e.target) || activeMenuButton?.contains(e.target)) return;
    closeRowMoreMenu();
  }

  downloadLink.addEventListener('change', () => {
    const packageUrl = rowMoreMenu.dataset.packageUrl;
    if (packageUrl) window.open(packageUrl, '_blank', 'noopener');
    closeRowMoreMenu();
  });

  rowMoreMenu.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    closeRowMoreMenu({ restoreFocus: true });
  }, { capture: true });

  const rowMenuButtons = document.querySelectorAll('.rowMenuButton');
  rowMenuButtons.forEach(button => {
    button.setAttribute('aria-controls', 'rowMoreMenu');
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', e => {
      e.stopPropagation();
      if (!rowMoreMenu.hidden && activeMenuButton === e.currentTarget) {
        closeRowMoreMenu();
        return;
      }

      closeRowMoreMenu();
      const menuButton = e.currentTarget;
      const bounds = menuButton.getBoundingClientRect();
      rowMoreMenu.style.top = `${bounds.bottom + window.scrollY + 4}px`;
      rowMoreMenu.style.left = `${Math.max(8, Math.min(bounds.right - 160, window.innerWidth - 168)) + window.scrollX}px`;
      rowMoreMenu.dataset.packageUrl = menuButton.dataset.packageUrl ?? '';
      rowMoreMenu.hidden = false;
      activeMenuButton = menuButton;
      activeMenuButton.setAttribute('aria-expanded', 'true');
      setTimeout(() => {
        document.addEventListener('click', hideRowMoreMenu);
        downloadLink.focus();
      }, 1);
    });
  });

  const packageInfoModal = document.getElementById('packageInfoModal');
  const packageInfoModalClose = document.getElementById('packageInfoModalClose');
  packageInfoModalClose.addEventListener('click', () => {
    packageInfoModal.hidden = true;
  });

  // Fluent dialogs use nested shadow-rooted elements, so we need to use JS to style them
  const modalControl = packageInfoModal.shadowRoot?.querySelector('.control');
  if (modalControl) {
    modalControl.style.maxHeight = '90%';
    modalControl.style.overflowY = 'auto';
  }

  const packageInfoName = document.getElementById('packageInfoName');
  const packageInfoId = document.getElementById('packageInfoId');
  const packageInfoVersion = document.getElementById('packageInfoVersion');
  const packageInfoDescription = document.getElementById('packageInfoDescription');
  const packageInfoAuthor = document.getElementById('packageInfoAuthor');
  const packageInfoDependencies = document.getElementById('packageInfoDependencies');
  const packageInfoKeywords = document.getElementById('packageInfoKeywords');
  const packageInfoLicense = document.getElementById('packageInfoLicense');

  const rowAddToVccButtons = document.querySelectorAll('.rowAddToVccButton');
  rowAddToVccButtons.forEach((button) => {
    button.addEventListener('click', () => window.location.assign(`vcc://vpm/addRepo?url=${encodeURIComponent(LISTING_URL)}`));
  });

  const rowPackageInfoButton = document.querySelectorAll('.rowPackageInfoButton');
  rowPackageInfoButton.forEach((button) => {
    button.addEventListener('click', async e => {
      const packageId = e.currentTarget.dataset?.packageId;
      const packageVersion = e.currentTarget.dataset?.packageVersion;
      let packageInfo;

      try {
        const listingData = await getListingData();
        packageInfo = listingData?.packages?.[packageId]?.versions?.[packageVersion];
      } catch (error) {
        console.error('Could not load package information.', error);
        document.getElementById('copyStatus').textContent = 'パッケージ情報を読み込めませんでした。';
        return;
      }

      if (!packageInfo) {
        console.error(`Did not find package ${packageId} at version ${packageVersion}.`);
        return;
      }

      packageInfoName.textContent = packageInfo.displayName || packageInfo.name;
      packageInfoId.textContent = packageId;
      packageInfoVersion.textContent = `v${packageInfo.version}`;
      packageInfoDescription.textContent = packageInfo.description || '';
      packageInfoAuthor.textContent = packageInfo.author?.name || '';
      setExternalLink(packageInfoAuthor, packageInfo.author?.url);

      if ((packageInfo.keywords?.length ?? 0) === 0) {
        packageInfoKeywords.parentElement.classList.add('hidden');
      } else {
        packageInfoKeywords.parentElement.classList.remove('hidden');
        packageInfoKeywords.innerHTML = null;
        packageInfo.keywords.forEach(keyword => {
          const keywordDiv = document.createElement('div');
          keywordDiv.classList.add('me-2', 'mb-2', 'badge');
          keywordDiv.textContent = keyword;
          packageInfoKeywords.appendChild(keywordDiv);
        });
      }

      const licenseUrl = packageInfo.licensesUrl || packageInfo.licenseUrl;
      if (!packageInfo.license?.length && !licenseUrl?.length) {
        packageInfoLicense.parentElement.classList.add('hidden');
      } else {
        packageInfoLicense.parentElement.classList.remove('hidden');
        packageInfoLicense.textContent = packageInfo.license || 'ライセンスを見る';
        setExternalLink(packageInfoLicense, licenseUrl);
      }

      packageInfoDependencies.innerHTML = null;
      Object.entries(packageInfo.vpmDependencies ?? packageInfo.dependencies ?? {}).forEach(([name, version]) => {
        const depRow = document.createElement('li');
        depRow.classList.add('mb-2');
        depRow.textContent = `${name} @ v${version}`;
        packageInfoDependencies.appendChild(depRow);
      });

      packageInfoModal.hidden = false;

      setTimeout(() => {
        const height = packageInfoModal.querySelector('.col').clientHeight;
        modalControl?.style.setProperty('--dialog-height', `${height + 14}px`);
      }, 1);
    });
  });

  const packageInfoVccUrlFieldCopy = document.getElementById('packageInfoVccUrlFieldCopy');
  packageInfoVccUrlFieldCopy.addEventListener('click', async () => {
    const vccUrlField = document.getElementById('packageInfoVccUrlField');
    await copyFieldValue(vccUrlField, packageInfoVccUrlFieldCopy);
  });

  const packageInfoListingHelp = document.getElementById('packageInfoListingHelp');
  packageInfoListingHelp.addEventListener('click', () => {
    addListingToVccHelp.hidden = false;
  });
})();
