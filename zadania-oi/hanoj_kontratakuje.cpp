// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Hanoj kontratakuje (hak) - XXXIV OI, I etap

    Obserwacje:
    1. Wieża działa jak kolejka: zdejmujemy z góry, wkładamy na spód. Dwie kolejki wystarczą
       do sortowania pozycyjnego (od najmłodszego bitu), więc pozostałe wieże są niepotrzebne.
    2. Najpierw przekładamy wszystko na wieżę 1. Każdemu krążkowi nadajemy klucz: miejsce
       w docelowym układzie czytanym wieżami 1, 2, ..., k od góry do dołu.
    3. Przebieg dla bitu b: zdejmujemy n razy z wieży 1. Krążek z bitem 0 wraca na spód wieży 1,
       z bitem 1 idzie na wieżę 2. Potem wieżę 2 przekładamy na spód wieży 1. Porządek wśród
       równych bitów się nie zmienia, więc po wszystkich bitach klucze są posortowane.
    4. Na koniec pierwsze c[1] krążków przekładamy na spód wieży 1, kolejne c[2] na wieżę 2 itd.
    5. Bit 1 ma co najwyżej n/2 kluczy, a bitów jest 17, więc ruchów jest co najwyżej
       n + 17 * 1.5n + n = 27.5n, czyli 2 750 000 dla n = 100 000.
    Złożoność: O(n log n).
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
    int k, n = 0;
    cin >> k;
    vector<vector<int>> cel(k), akt(k);
    for(auto *uklad : {&cel, &akt})
        for(auto &w : *uklad){
            int c;
            cin >> c;
            w.resize(c);
            for(int &x : w) cin >> x;
        }
    for(auto &w : cel) n += w.size();

    vector<int> klucz(n + 1);
    int nr = 0;
    for(auto &w : cel)
        for(int x : w) klucz[x] = nr++;

    vector<pair<char, char>> ruchy;
    vector<int> q; // klucze krążków na wieży 1 od góry do dołu
    for(int x : akt[0]) q.pb(klucz[x]);
    for(int i = 1; i < k; i++)
        for(int x : akt[i]){
            q.pb(klucz[x]);
            ruchy.pb({i + 1, 1});
        }

    for(int b = 0; (1 << b) < n; b++){
        vector<int> zera, jedynki;
        for(int x : q){
            if(x >> b & 1){ jedynki.pb(x); ruchy.pb({1, 2}); }
            else { zera.pb(x); ruchy.pb({1, 1}); }
        }
        for(int x : jedynki){ zera.pb(x); ruchy.pb({2, 1}); }
        q = zera;
    }

    for(int i = 0; i < k; i++)
        for(size_t j = 0; j < cel[i].size(); j++) ruchy.pb({1, i + 1});

    cout << ruchy.size() << endl;
    for(auto [a, b] : ruchy) cout << int(a) << ' ' << int(b) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
