// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wąż (waz) - IV OIG, etap I

    Obserwacje:
    1. Symulujemy grę: ciało węża trzymamy w kolejce dwustronnej (głowa z przodu, ogon
       z tyłu), a zajęte pola w tablicy - sprawdzenie kolizji w O(1).
    2. Najpierw przesuwa się głowa, więc wejście na pole, na którym jest jeszcze ogon,
       to także zderzenie. Po zjedzeniu jabłka ogon zostaje (wąż rośnie), w przeciwnym
       razie zwalniamy pole ogona.
    3. Kierunki numerujemy N, E, S, W - skręt w prawo to +1, w lewo -1 (mod 4).
    Złożoność: O(n * m + r).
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

void solve(){
    int n, m, r;
    char start;
    cin >> n >> m >> r >> start;
    vector<string> g(n);
    deque<int> cialo; // pola węża jako i * m + j, głowa na początku
    for(int i = 0; i < n; i++){
        cin >> g[i];
        for(int j = 0; j < m; j++) if(g[i][j] == 'W') cialo.pb(i * m + j);
    }
    vector<char> zajete(n * m, 0);
    zajete[cialo.front()] = 1;
    const int di[4] = {-1, 0, 1, 0}, dj[4] = {0, 1, 0, -1};
    int kier = string("NESW").find(start);
    for(int t = 1; t <= r; t++){
        char c;
        cin >> c;
        if(c == 'P') kier = (kier + 1) % 4;
        else if(c == 'L') kier = (kier + 3) % 4;
        int i = cialo.front() / m + di[kier], j = cialo.front() % m + dj[kier];
        if(i < 0 || i >= n || j < 0 || j >= m || zajete[i * m + j]){ cout << t << endl; return; }
        cialo.push_front(i * m + j);
        zajete[i * m + j] = 1;
        if(g[i][j] == 'J') g[i][j] = '.'; // jabłko zjedzone - wąż rośnie
        else{ zajete[cialo.back()] = 0; cialo.pop_back(); }
    }
    cout << "OK" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
