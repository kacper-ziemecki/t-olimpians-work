// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Skoczek (skoczek) - X OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Numeracja ruchów z rysunku (zgodnie z ruchem wskazówek zegara, od góry): 1 = (-2,+1), 2 = (-1,+2),
       3 = (+1,+2), 4 = (+2,+1), 5 = (+2,-1), 6 = (+1,-2), 7 = (-1,-2), 8 = (-2,-1) (wiersz, kolumna);
       pasuje do przykładu 3614 dla planszy 3x3.
    2. Dopóki do celu zostaje więcej niż 9 w którymś wymiarze, idziemy zachłannie: (+2,+1) lub (+1,+2)
       w stronę większej odległości, a przy krawędzi zygzakiem ((+2,-1) / (-1,+2)). Każdy ruch zostaje na planszy.
    3. Końcówkę liczymy BFS-em w prostokącie co najwyżej 10x10 przy polu (n, m) (graf skoczka jest tam spójny).
       Długość mieści się w n + m + 2 (sprawdzone dla wszystkich plansz do 60x60 i dużych).
    Złożoność: O(n + m).
*/
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

const int DX[9] = {0, -2, -1, 1, 2, 2, 1, -1, -2};
const int DY[9] = {0, 1, 2, 2, 1, -1, -2, -2, -1};

void solve(){
    int n, m;
    cin >> n >> m;
    int x = 1, y = 1;
    string ruchy;
    auto rusz = [&](int d){ x += DX[d]; y += DY[d]; ruchy += char('0' + d); };
    while(n - x > 9 || m - y > 9){
        int dx = n - x, dy = m - y;
        if(dx > dy) rusz(dy >= 1 ? 4 : 5);
        else rusz(dx >= 1 ? 3 : 2);
    }
    // BFS w prostokącie [r0, n] x [c0, m]
    int r0 = max(1, n - 9), c0 = max(1, m - 9), R = n - r0 + 1, C = m - c0 + 1;
    auto id = [&](int a, int b){ return (a - r0) * C + (b - c0); };
    vector<int> skad(R * C, -1), jak(R * C, 0);
    queue<int> q;
    int start = id(x, y);
    skad[start] = start; q.push(start);
    while(!q.empty()){
        int v = q.front(); q.pop();
        int a = v / C + r0, b = v % C + c0;
        for(int d = 1; d <= 8; d++){
            int na = a + DX[d], nb = b + DY[d];
            if(na < r0 || na > n || nb < c0 || nb > m) continue;
            int u = id(na, nb);
            if(skad[u] >= 0) continue;
            skad[u] = v; jak[u] = d; q.push(u);
        }
    }
    string koniec;
    for(int v = id(n, m); v != start; v = skad[v]) koniec += char('0' + jak[v]);
    reverse(koniec.begin(), koniec.end());
    ruchy += koniec;
    cout << ruchy.size() << endl << ruchy << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
