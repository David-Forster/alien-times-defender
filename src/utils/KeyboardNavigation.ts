import Phaser from 'phaser';

/** KeyboardNavigation enables keyboard-based navigation for UI elements in Phaser scenes. It manages focus highlighting and selection for accessible game menus. */

export interface FocusableElement {
  obj: Phaser.GameObjects.GameObject;
  action: () => void;
  originalColor: string;
}

export class KeyboardNavigation {
  setupNavigation(
    scene: Phaser.Scene,
    elements: FocusableElement[],
    onSelect: (element: FocusableElement) => void,
  ) {
    let currentFocusIndex = 0;

    const highlight = (index: number) => {
      elements.forEach((el, i) => {
        const text = el.obj as Phaser.GameObjects.Text;
        text.setStyle({
          backgroundColor: i === index ? '#00aa00' : el.originalColor,
        });
      });
    };

    highlight(currentFocusIndex);

    scene.input.keyboard.on('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        event.preventDefault();
        if (event.shiftKey) {
          currentFocusIndex =
            (currentFocusIndex - 1 + elements.length) % elements.length;
        } else {
          currentFocusIndex = (currentFocusIndex + 1) % elements.length;
        }
        highlight(currentFocusIndex);
      } else if (event.key === 'ArrowDown') {
        currentFocusIndex = (currentFocusIndex + 1) % elements.length;
        highlight(currentFocusIndex);
      } else if (event.key === 'ArrowUp') {
        currentFocusIndex =
          (currentFocusIndex - 1 + elements.length) % elements.length;
        highlight(currentFocusIndex);
      } else if (event.key === 'Enter') {
        onSelect(elements[currentFocusIndex]);
      }
    });
  }
}
