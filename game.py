MAP_WIDTH = 24
MAP_HEIGHT = 12


def generate_demo_map(width: int = MAP_WIDTH, height: int = MAP_HEIGHT) -> list[list[str]]:
    """Create a grassland demo map with landmarks we can build on."""
    game_map = [["."] * width for _ in range(height)]

    for x in range(width):
        game_map[0][x] = "T"
        game_map[height - 1][x] = "T"
    for y in range(height):
        game_map[y][0] = "T"
        game_map[y][width - 1] = "T"

    for y in range(2, height - 2):
        river_x = 5 if y < height // 2 else 6
        game_map[y][river_x] = "~"
        game_map[y][river_x + 1] = "~"

    for y in range(3, 7):
        for x in range(12, 17):
            game_map[y][x] = "s"
    game_map[4][14] = "R"

    for y in range(8, 10):
        for x in range(14, 19):
            game_map[y][x] = "f"

    game_map[2][19] = "C"
    game_map[8][20] = "H"

    return game_map


def print_map_legend() -> None:
    print("Legend: . grass | T trees | ~ river | s stone | R ruins | f farm | C campfire | H hut")


def render_world_map(game_map: list[list[str]], player_pos: tuple[int, int]) -> str:
    px, py = player_pos
    rows: list[str] = []
    for y, row in enumerate(game_map):
        out_row: list[str] = []
        for x, tile in enumerate(row):
            out_row.append("P" if (x, y) == (px, py) else tile)
        rows.append(" ".join(out_row))
    return "\n".join(rows)


def first_person_view(game_map: list[list[str]], player_pos: tuple[int, int], facing: str) -> str:
    x, y = player_pos
    offsets = {
        "N": (0, -1),
        "S": (0, 1),
        "E": (1, 0),
        "W": (-1, 0),
    }
    dx, dy = offsets[facing]
    tx, ty = x + dx, y + dy
    front_tile = game_map[ty][tx] if 0 <= ty < len(game_map) and 0 <= tx < len(game_map[0]) else "T"
    return (
        "FIRST-PERSON VIEW\n"
        f"You are facing {facing}.\n"
        f"Ahead of you: '{front_tile}' tile.\n"
        "Commands: w/a/s/d to move, left/right to rotate, pov to switch camera, q to quit"
    )


def second_person_view(game_map: list[list[str]], player_pos: tuple[int, int], facing: str) -> str:
    return (
        "SECOND-PERSON VIDEO MODEL (orbit camera)\n"
        f"Camera tracks the hero from outside. Facing: {facing}\n\n"
        f"{render_world_map(game_map, player_pos)}\n\n"
        "Commands: w/a/s/d to move, left/right to rotate, pov to switch camera, q to quit"
    )


def try_move(game_map: list[list[str]], player_pos: tuple[int, int], direction: str) -> tuple[int, int]:
    x, y = player_pos
    offsets = {"w": (0, -1), "s": (0, 1), "a": (-1, 0), "d": (1, 0)}
    dx, dy = offsets[direction]
    nx, ny = x + dx, y + dy
    if game_map[ny][nx] == "T":
        return player_pos
    return nx, ny


def rotate(facing: str, turn: str) -> str:
    order = ["N", "E", "S", "W"]
    idx = order.index(facing)
    if turn == "right":
        return order[(idx + 1) % 4]
    return order[(idx - 1) % 4]


def play_map_demo() -> None:
    game_map = generate_demo_map()
    player_pos = (3, 9)
    facing = "N"
    pov_mode = "first"

    print("=== Number Quest: Map Prototype ===")
    print_map_legend()

    while True:
        print()
        if pov_mode == "first":
            print(first_person_view(game_map, player_pos, facing))
        else:
            print(second_person_view(game_map, player_pos, facing))

        command = input("\nAction: ").strip().lower()
        if command == "q":
            print("Goodbye, explorer.")
            break
        if command == "pov":
            pov_mode = "second" if pov_mode == "first" else "first"
            print(f"Switched POV to {pov_mode}-person.")
            continue
        if command in {"left", "right"}:
            facing = rotate(facing, command)
            continue
        if command in {"w", "a", "s", "d"}:
            player_pos = try_move(game_map, player_pos, command)
            continue
        print("Unknown command.")


if __name__ == "__main__":
    play_map_demo()
