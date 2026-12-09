// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Drzewo (drzewo) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Pełne drzewo o głębokości G ma 2^G - 1 wierzchołków; poddrzewo wierzchołka na głębokości d
       (korzeń ma głębokość 1) ma 2^(G - d + 1) - 1 wierzchołków.
    2. Głębokość v to liczba bitów v, a przodkowie v to v/2, v/4, ..., 1 (najwyżej 60 kroków).
    3. Odejmujemy poddrzewa tylko tych brzydkich wierzchołków, których żaden przodek nie jest
       brzydki (pozostałe i tak znikną razem z przodkiem). Duplikaty usuwamy.
    Złożoność: O(N * G * log N).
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
    int G, n;
    cin >> G >> n;
    vector<long long> a(n);
    for(auto &x : a) cin >> x;
    sort(a.begin(), a.end());
    a.erase(unique(a.begin(), a.end()), a.end());
    long long wynik = (1LL << G) - 1;
    for(long long v : a){
        bool przodek = false; // czy któryś przodek też jest brzydki
        for(long long u = v / 2; u >= 1 && !przodek; u /= 2) przodek = binary_search(a.begin(), a.end(), u);
        if(przodek) continue;
        int d = 64 - __builtin_clzll(v); // głębokość v
        wynik -= (1LL << (G - d + 1)) - 1;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
