/** Each row pairs a visitor with one little episode. Keep the order: earlier pages use it too. */
interface Adventure {
  title: string;
  plant: string;
  name: string;
  episodes: [visitor: string, story: string][];
}

export const adventures: Record<string, Adventure[]> = {
  Spring: [
    {
      title: 'The Little Seed', plant: 'sunflower', name: 'Sunflowers',
      episodes: [
        ['robin', 'A robin dropped a seed into Corgi’s open satchel. They planted it by the gate. By breakfast, a little yellow face was peeping over the fence.'],
        ['bee', 'A bee landed on the tallest sunflower. When she took off again, she was wearing enormous yellow trousers. Pollen pockets!'],
        ['hedgehog', 'Hedgehog tried to measure the sunflower in paw lengths. He lost count at eleven, so Corgi fetched a very long piece of string.'],
        ['bunny', 'The string led all the way to a pair of pink ears. “Excuse me,” said a small voice. “Is this the way to the tulips?”'],
      ],
    },
    {
      title: 'A Visitor in the Flowers', plant: 'tulips', name: 'Tulips',
      episodes: [
        ['bunny', 'Corgi parted the tulips. Bunny had dug a front door beneath them, with a red petal for a welcome mat.'],
        ['butterfly', 'One tulip took off and flew away. Corgi blinked. It was a butterfly, wearing exactly the right shade of pink.'],
        ['bear', 'Rain pattered on the flowers. Bear held a tulip over Corgi’s head. It kept one ear perfectly dry.'],
        ['robin', 'Robin tucked an invitation into each tulip cup. “Party under the cherry tree. Please bring your favourite sound.”'],
      ],
    },
    {
      title: 'The Garden Party', plant: 'cherry', name: 'Cherry blossom',
      episodes: [
        ['bee', 'Bee brought a buzz to the party. Corgi tried to hum along and sneezed a flurry of pink petals into the air.'],
        ['bunny', 'Bunny drummed two back feet against a root. Down came a shower of blossom, right on the beat.'],
        ['robin', 'Robin sang from the highest branch. Corgi joined in with a long, wobbly howl. Even the leaves applauded.'],
        ['butterfly', 'Butterfly brought no sound at all. In the hush between songs, everyone heard the petals landing on the grass.'],
        ['fox', 'Fox led a parade round the cherry tree. Petals clung to her tail, and every swish sent confetti over the dancers.'],
        ['squirrel', 'After the party, Squirrel folded a petal into a tiny envelope. Inside was a map with a strawberry where the X should be.'],
      ],
    },
  ],
  Summer: [
    {
      title: 'The Strawberry Picnic', plant: 'berries', name: 'Wild strawberries',
      episodes: [
        ['bunny', 'Bunny followed a trail of red dots to the strawberry patch. Corgi had saved the biggest berry for two. They started at opposite ends.'],
        ['bear', 'A bear arrived with a picnic cloth too big for the clearing. They spread it out anyway. Now the ants had a picnic table too.'],
        ['bee', 'Bee inspected the strawberries one by one. The very sweetest, she decided, was the one stuck to the end of Corgi’s nose.'],
        ['duck', 'A duckling waddled off with the picnic basket. At the reeds she climbed inside. “Coming aboard?” she called.'],
      ],
    },
    {
      title: 'The Secret Pond', plant: 'lilies', name: 'Water lilies',
      episodes: [
        ['duck', 'Beyond the reeds lay a secret pond. Duckling gave Corgi a tour in a basket boat, with a lily pad for a sail.'],
        ['butterfly', 'Butterfly skimmed the water. A second butterfly flew upside down beneath her, matching every turn. Corgi looked down and found another corgi!'],
        ['bear', 'Bear taught Corgi to paddle. Four paws made quite a splash. A little wave carried them both straight back to shore.'],
        ['firefly', 'A tiny lamp winked among the lilies. Corgi winked back. The lamp floated up and led the way home.'],
      ],
    },
    {
      title: 'A Thousand Little Lights', plant: 'moonflowers', name: 'Moonflowers',
      episodes: [
        ['firefly', 'At dusk, a firefly tapped on a flower bud. The white petals opened like an umbrella. All along the path, more umbrellas opened.'],
        ['fox', 'Fox tried to count the little lights. Every time she got to ten, they swapped places and she dissolved into giggles.'],
        ['bunny', 'One blink meant left. Two meant right. Three meant spin around! Corgi and Bunny followed the lights until the moon was dizzy.'],
        ['hedgehog', 'Hedgehog passed under a low branch. When he came out, twenty little lights were riding on his back. “Last stop, moonflowers!”'],
        ['duck', 'Duckling came looking for a night-light. Corgi showed her the moon in a drop of dew, tucked inside a flower.'],
        ['squirrel', 'One light shone a little brighter than the others. Beneath it, Squirrel found the first golden acorn of the year.'],
      ],
    },
  ],
  Autumn: [
    {
      title: 'The Acorn Collector', plant: 'oak', name: 'Golden oak',
      episodes: [
        ['squirrel', 'Plonk! An acorn bounced into Corgi’s satchel. Squirrel leaned out of the oak. “Good catch! Only a hundred more!”'],
        ['hedgehog', 'Hedgehog rolled through the fallen leaves and came out wearing three acorn hats. One for each friend.'],
        ['robin', 'Robin drew a map of Squirrel’s hiding places. There was one under every leaf. Then the wind blew.'],
        ['bear', 'Bear sniffed out the last missing acorn. It was sitting on something round and orange, much too big for a satchel.'],
      ],
    },
    {
      title: 'The Enormous Pumpkin', plant: 'pumpkin', name: 'Pumpkin patch',
      episodes: [
        ['bear', 'Bear pushed. Corgi pulled. The enormous pumpkin turned half an inch. Then it rolled down the hill all by itself.'],
        ['bunny', 'Bunny ran ahead to open the gate. The pumpkin was wider than the gate, so they opened the other half as well.'],
        ['hedgehog', 'Hedgehog wedged a stone under the pumpkin just before it reached the pond. “Brakes,” he explained.'],
        ['squirrel', 'Squirrel tapped on the pumpkin. It sounded like a drum. Corgi tapped twice to call everyone to supper.'],
      ],
    },
    {
      title: 'The Harvest Feast', plant: 'mushrooms', name: 'Toadstool ring',
      episodes: [
        ['hedgehog', 'Hedgehog found a circle of toadstools. Just the right number of seats for a feast, with a little one for the salt.'],
        ['bear', 'Bear brought a pot of pumpkin soup and one very long ladle. Corgi could serve everyone without leaving his seat.'],
        ['robin', 'Robin carried bread crumbs to the smallest guests. From under the table came a tiny chorus of thank-yous.'],
        ['squirrel', 'Squirrel saved a pumpkin seed in an acorn cup. “For next year’s soup,” she said, patting the soil over it.'],
        ['bunny', 'Bunny collected the spoons and played a tune on them. Corgi joined in on the empty soup pot.'],
        ['fox', 'After the feast Fox laid a white cloth over the toadstools. In the morning, snow had covered the rest of the garden to match.'],
      ],
    },
  ],
  Winter: [
    {
      title: 'Footprints in the Snow', plant: 'fir', name: 'Snowy fir',
      episodes: [
        ['fox', 'A trail of tiny paw prints ended at a snowy fir. Corgi looked up. A little fox looked down. “How did you find me?”'],
        ['bunny', 'Bunny hopped in circles around the fir. Corgi added a stem of paw prints. From the hill it looked like a flower.'],
        ['bear', 'Bear and Corgi walked backwards in the snow. Anyone following their tracks would think they had both flown away.'],
        ['robin', 'The snow came down so thickly that Robin lost the path. Corgi saw a warm light flicker between the branches.'],
      ],
    },
    {
      title: 'The Lantern Walk', plant: 'lanterns', name: 'Lantern tree',
      episodes: [
        ['firefly', 'A whole tree of lanterns lit the way. In the smallest one sat Firefly, proudly shining as hard as he could.'],
        ['fox', 'Fox held a lantern low. Corgi’s shadow stretched up the hill until his ears brushed the stars.'],
        ['bear', 'Bear lifted a lantern high. Now Corgi’s shadow was so small it fitted between his paws.'],
        ['robin', 'Robin flew ahead with a ribbon of light. At the end of the walk he tied it to the tip of a little fir.'],
      ],
    },
    {
      title: 'The Wishing Tree', plant: 'wishing', name: 'Wishing tree',
      episodes: [
        ['squirrel', 'Squirrel hung little golden acorns on the fir. Each held a wish, folded up very small.'],
        ['bunny', 'Bunny tied a bow around the lowest branch. “So the smallest friends can reach a wish too.”'],
        ['fox', 'Fox whispered a wish for music. The wind stirred the branches and every little bell on the tree began to sing.'],
        ['bear', 'Bear lifted Corgi to the top of the tree. Corgi hung up a star and wished for another year of adventures together.'],
        ['firefly', 'Firefly sent the wishes up to the stars, one blink at a time. Just before dawn a star blinked back.'],
        ['robin', 'In the morning, a tiny seed lay beneath the wishing tree. Robin tucked it safely into the pocket of Corgi’s satchel.'],
      ],
    },
  ],
};
