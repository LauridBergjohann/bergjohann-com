<script lang="ts">
	const id = $props.id();
	const pines = [
		[7, 143, 1.9],
		[58, 149, 1.2],
		[98, 138, 0.82],
		[144, 165, 1.15],
		[212, 163, 0.67],
		[285, 139, 0.78],
		[348, 157, 1.5],
		[392, 122, 1.8]
	];
</script>

<svg viewBox="0 0 400 215" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
	<defs>
		<linearGradient id={id + 'sky'} x2="0" y2="1">
			<stop stop-color="#32b7e5" /><stop offset=".65" stop-color="#fff3ba" />
		</linearGradient>
		<linearGradient id={id + 'pool'} x2="0" y2="1">
			<stop stop-color="#c1ffff" /><stop offset="1" stop-color="#03a5b8" />
		</linearGradient>
		<linearGradient id={id + 'grass'} x2="0" y2="1">
			<stop stop-color="#edff68" /><stop offset=".35" stop-color="#a1da28" /><stop
				offset="1"
				stop-color="#39a229"
			/>
		</linearGradient>
		<g id={id + 'tree'}>
			<path
				fill="#14604b"
				d="M-27 0L-12-29L-22-27L-8-51L-16-48L0-85L16-48L8-51L22-27L12-29L27 0Z"
			/>
			<path fill="#529c46" d="M0-85L16-48L4-58L22-27L1-39L27 0L0-17Z" />
		</g>
		<g id={id + 'rock'}>
			<path fill="#563938" d="M-90 0H82L75 42L53 64L58 100H-90Z" />
			<path fill="#865544" d="M20 24L60 17L72 41L44 65L21 50ZM-19 20L13 28L24 69L4 94L-34 75Z" />
			<path
				fill={'url(#' + id + 'grass)'}
				d="M-90 2Q-72-9-53-5L-40-18L-36-5Q-10-13 12-6L28-15L24-7Q56-13 69-5Q96-6 88 17L78 11Q69 36 61 19Q42 35 31 16Q20 21 5 15Q-7 32-19 19Q-54 32-66 16L-90 21Z"
			/>
		</g>
	</defs>
	<path fill={'url(#' + id + 'sky)'} d="M0 0H400V215H0Z" />
	<path
		fill="#fffdf3"
		d="M59 47Q57 30 74 31Q92-10 118 26Q143 21 147 40L189 47ZM236 30Q235 17 251 20Q266 2 277 19L305 30Z"
	/>
	<path fill="#73bab0" d="M0 99L90 57L132 92L209 30L292 90L366 38L400 75V215H0Z" />
	<path fill="#fffbee" d="M175 58L209 30L252 61L221 51L213 63L198 52Z" />
	<path fill="#389c85" d="M0 140Q90 57 170 128Q240 97 259 123Q332 61 400 90V210H0Z" />
	<path fill="#276e5a" d="M0 159L91 126H283L400 101V215H0Z" />
	<path
		fill={'url(#' + id + 'pool)'}
		d="M168 125H253Q250 176 271 192H400V215H0V192H149Q168 174 168 125Z"
	/>
	<path
		stroke="#efffff"
		fill="none"
		stroke-width="4"
		d="M178 127L175 168M194 135L190 185M245 125L248 153M158 200H205M227 206H266"
	/>
	{#each pines as [x, y, scale] (x)}
		<use
			href={'#' + id + 'tree'}
			transform={'translate(' + x + ' ' + y + ') scale(' + scale + ')'}
		/>
	{/each}
	<use href={'#' + id + 'rock'} transform="translate(48 156)" />
	<use href={'#' + id + 'rock'} transform="translate(360 116) scale(-1 1)" />
	<g transform="translate(86 132)">
		<rect x="-7" y="-3" width="14" height="22" rx="6" fill="#ffe8b5" />
		<path fill="#eb4321" d="M-21 2C-21-26 19-30 21 2Q2 7-21 2Z" />
		<circle cx="-8" cy="-9" r="5" fill="#fff" /><circle cx="8" cy="-4" r="4" fill="#fff" />
	</g>
	{#each [[142, 90], [203, 68], [264, 59]] as [x, y] (x)}
		<g transform={'translate(' + x + ' ' + y + ') rotate(14)'}>
			<ellipse rx="15" ry="19" fill="#fd8e00" stroke="#984510" stroke-width="2" />
			<ellipse cx="-3" rx="13" ry="17" fill="#ffb400" stroke="#fff06c" stroke-width="4" />
			<path d="M-3-10L2 0L-3 10L-8 0Z" fill="#ffe97a" />
			<path d="M6-27L8-18L17-16L8-14L6-5L4-14L-5-16L4-18Z" fill="#fff" />
		</g>
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
