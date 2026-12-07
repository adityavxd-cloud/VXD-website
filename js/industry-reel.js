(() => {
  const reel = document.querySelector('#industryReel');
  if (!reel) return;

  const stage = reel.querySelector('[data-industry-stage]');
  const title = reel.querySelector('[data-industry-title]');
  const description = reel.querySelector('[data-industry-description]');
  const count = reel.querySelector('[data-industry-count]');
  const previous = reel.querySelector('[data-industry-prev]');
  const next = reel.querySelector('[data-industry-next]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const industries = [
    {
      name: 'Maritime & Shipping',
      description: 'Crew & competency management, fleet & vessel operations, planned maintenance systems, maritime learning & compliance.',
      image: 'https://images.unsplash.com/photo-1540946485063-a40da27545f8?auto=format&fit=crop&w=1200&q=82',
      alt: 'Cargo vessel at sea',
    },
    {
      name: 'Healthcare',
      description: 'Healthcare portals, workflow digitization, patient & staff experience, operational intelligence.',
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=82',
      alt: 'Healthcare professionals working together',
    },
    {
      name: 'Education & LMS',
      description: 'Learning management systems, competency & assessment, certification management, digital learning experiences.',
      image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=82',
      alt: 'Students learning together',
    },
    {
      name: 'Finance & ERP',
      description: 'ERP solutions, accounting platforms, financial workflows, business reporting & analytics.',
      image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=82',
      alt: 'Financial data and reporting',
    },
    {
      name: 'Retail',
      description: 'Customer experience platforms, digital signage solutions, business intelligence, retail operations, process automation.',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=82',
      alt: 'Modern retail store',
    },
    {
      name: 'Manufacturing',
      description: 'Production visibility, operational dashboards, manufacturing intelligence, process automation.',
      image: 'https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=1200&q=82',
      alt: 'Advanced manufacturing facility',
    },
    {
      name: 'Government',
      description: 'Citizen-centric platforms, enterprise portals, workflow digitization, data management.',
      image: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=82',
      alt: 'Government institution architecture',
    },
    {
      name: 'Logistics',
      description: 'Logistics platforms, resource planning, fleet visibility, operational analytics.',
      image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=82',
      alt: 'Logistics warehouse and transport',
    },
    {
      name: 'Hospitality',
      description: 'Smart workplace solutions, digital guest experiences, booking & scheduling, information displays.',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=82',
      alt: 'Modern hospitality venue',
    },
    {
      name: 'Banking & Finance',
      description: 'Secure business applications, process automation, financial dashboards, compliance & reporting.',
      image: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=82',
      alt: 'Banking and finance professionals',
    },
    {
      name: 'Engineering',
      description: 'Enterprise applications, process digitization, data visualization, engineering support systems.',
      image: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1200&q=82',
      alt: 'Engineering and industrial work',
    },
    {
      name: 'Enterprise',
      description: 'Digital workplace solutions, workflow automation, business process transformation.',
      image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=82',
      alt: 'Modern enterprise workplace',
    },
  ];
  const tiles = industries.map((industry, index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'industry-reel-tile';
    tile.setAttribute('aria-label', `${industry.name}: ${industry.description}`);
    tile.dataset.industryIndex = String(index);

    const image = document.createElement('img');
    image.src = industry.image;
    image.alt = '';
    image.draggable = false;
    image.decoding = 'async';

    const label = document.createElement('span');
    label.textContent = industry.name;

    tile.append(image, label);
    tile.addEventListener('click', () => select(index, true));
    stage.append(tile);
    return tile;
  });

  let selectedIndex = 0;
  let elapsed = 0;
  let lastFrame = 0;
  let phaseOffset = 0;

  function select(index, center = false) {
    selectedIndex = (index + industries.length) % industries.length;
    if (center) {
      phaseOffset = -selectedIndex / industries.length
        - (reducedMotion.matches ? 0 : elapsed / 52000);
    }
    const selected = industries[selectedIndex];
    title.textContent = selected.name;
    description.textContent = selected.description;
    count.textContent = String(selectedIndex + 1).padStart(2, '0');
    tiles.forEach((tile, tileIndex) => {
      tile.classList.toggle('is-selected', tileIndex === selectedIndex);
      tile.setAttribute('aria-pressed', String(tileIndex === selectedIndex));
    });
  }

  previous.addEventListener('click', () => select(selectedIndex - 1, true));
  next.addEventListener('click', () => select(selectedIndex + 1, true));
  reducedMotion.addEventListener('change', () => {
    phaseOffset = -selectedIndex / industries.length
      - (reducedMotion.matches ? 0 : elapsed / 52000);
  });
  reel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      select(selectedIndex - 1, true);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      select(selectedIndex + 1, true);
    }
  });

  function animate(timestamp) {
    if (lastFrame) elapsed += timestamp - lastFrame;
    lastFrame = timestamp;

    const width = stage.clientWidth;
    const radius = Math.max(width * 0.62, 220);
    const progress = reducedMotion.matches ? phaseOffset : elapsed / 52000 + phaseOffset;
    let centeredIndex = selectedIndex;
    let centeredDistance = Infinity;

    tiles.forEach((tile, index) => {
      const turn = (((index / tiles.length + progress + 0.5) % 1) * Math.PI * 2) - Math.PI;
      const distance = Math.abs(turn);
      if (distance < centeredDistance) {
        centeredIndex = index;
        centeredDistance = distance;
      }
      const x = -radius * Math.sin(turn);
      const z = radius * (1 - Math.cos(turn));
      const opacity = Math.max(0, Math.min(1, (1.42 - distance) / 0.28));
      const scale = 0.86 + 0.14 * Math.cos(turn);
      const visible = opacity > 0;

      tile.style.transform = `translate3d(calc(-50% + ${x}px), -50%, ${z}px) rotateY(${turn}rad) scale(${scale})`;
      tile.style.opacity = String(opacity);
      tile.style.zIndex = String(Math.round(z));
      tile.style.visibility = visible ? 'visible' : 'hidden';
      tile.style.pointerEvents = visible ? 'auto' : 'none';
      tile.tabIndex = visible ? 0 : -1;
    });

    if (centeredIndex !== selectedIndex) select(centeredIndex);
    window.requestAnimationFrame(animate);
  }

  select(0);
  window.requestAnimationFrame(animate);
})();
