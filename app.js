const originInput = document.getElementById('origin');
const destinationInput = document.getElementById('destination');
const originResults = document.getElementById('origin-results');
const destinationResults = document.getElementById('destination-results');
const measureBtn = document.getElementById('measure-btn');
const statusText = document.getElementById('status');
const resultCard = document.getElementById('result-card');
const resultText = document.getElementById('result-text');
const routeSummary = document.getElementById('route-summary');
const mapLink = document.getElementById('map-link');

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving/';

function formatDistance(meters) {
  if (!Number.isFinite(meters)) return '거리 정보를 확인할 수 없습니다.';
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${Math.round(meters)} m`;
}

function clearSuggestions(container) {
  container.innerHTML = '';
}

async function fetchPlaces(query, container) {
  if (!query.trim()) {
    clearSuggestions(container);
    return;
  }

  try {
    const response = await fetch(
      `${NOMINATIM_URL}?format=jsonv2&limit=5&q=${encodeURIComponent(query)}&accept-language=ko`
    );
    const items = await response.json();

    clearSuggestions(container);

    if (!items.length) {
      const empty = document.createElement('li');
      empty.textContent = '해당 명칭으로 검색된 장소가 없습니다.';
      empty.className = 'suggestion-btn';
      container.appendChild(empty);
      return;
    }

    items.forEach((item) => {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'suggestion-btn';
      button.textContent = `${item.display_name}`;
      button.addEventListener('click', () => {
        if (container === originResults) {
          originInput.value = item.display_name;
        } else {
          destinationInput.value = item.display_name;
        }
        clearSuggestions(container);
        statusText.textContent = '선택한 장소를 기준으로 거리를 계산합니다.';
      });
      li.appendChild(button);
      container.appendChild(li);
    });
  } catch (error) {
    console.error(error);
    clearSuggestions(container);
    statusText.textContent = '장소 검색 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
  }
}

let originSearchTimer;
let destinationSearchTimer;

originInput.addEventListener('input', () => {
  clearTimeout(originSearchTimer);
  originSearchTimer = setTimeout(() => fetchPlaces(originInput.value, originResults), 250);
});

destinationInput.addEventListener('input', () => {
  clearTimeout(destinationSearchTimer);
  destinationSearchTimer = setTimeout(() => fetchPlaces(destinationInput.value, destinationResults), 250);
});

function hideSuggestionsOnOutsideClick(event) {
  if (!event.target.matches('input')) {
    clearSuggestions(originResults);
    clearSuggestions(destinationResults);
  }
}

document.addEventListener('click', hideSuggestionsOnOutsideClick);

async function geocodePlace(text) {
  const response = await fetch(
    `${NOMINATIM_URL}?format=jsonv2&limit=1&q=${encodeURIComponent(text)}&accept-language=ko`
  );
  const items = await response.json();

  if (!items.length) {
    throw new Error('검색 결과가 없습니다. 실제 존재하는 장소명을 입력해 주세요.');
  }

  return items[0];
}

async function calculateRoute() {
  const originText = originInput.value.trim();
  const destinationText = destinationInput.value.trim();

  if (!originText || !destinationText) {
    statusText.textContent = '출발지와 도착지를 모두 입력해 주세요.';
    resultCard.classList.add('hidden');
    return;
  }

  statusText.textContent = '장소를 조회하고 있습니다…';
  resultCard.classList.add('hidden');

  try {
    const [origin, destination] = await Promise.all([
      geocodePlace(originText),
      geocodePlace(destinationText),
    ]);

    const startLon = origin.lon;
    const startLat = origin.lat;
    const endLon = destination.lon;
    const endLat = destination.lat;

    const routeResponse = await fetch(
      `${OSRM_URL}${startLon},${startLat};${endLon},${endLat}?overview=false&alternatives=false`
    );
    const routeData = await routeResponse.json();

    if (!routeData.routes || !routeData.routes.length) {
      throw new Error('경로를 계산할 수 없습니다. 다른 장소명을 입력해 주세요.');
    }

    const distanceMeters = routeData.routes[0].distance;
    const distanceLabel = formatDistance(distanceMeters);

    resultText.textContent = `총거리: ${distanceLabel}`;
    routeSummary.textContent = `${origin.display_name} → ${destination.display_name}`;

    const mapUrl = `https://www.openstreetmap.org/directions?engine=osrm_car&route=${startLat},${startLon};${endLat},${endLon}`;
    mapLink.href = mapUrl;
    mapLink.textContent = '지도에서 보기';

    resultCard.classList.remove('hidden');
    statusText.textContent = '거리 계산이 완료되었습니다.';
  } catch (error) {
    console.error(error);
    statusText.textContent = error.message || '거리 계산 중 오류가 발생했습니다.';
    resultCard.classList.add('hidden');
  }
}

measureBtn.addEventListener('click', calculateRoute);
