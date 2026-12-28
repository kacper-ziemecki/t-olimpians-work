// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kolejnosc operacji na roznych slowach nie ma znaczenia, wiec zawsze dopisujemy do krotszego.
// 2. Krotsze slowo musi byc prefiksem dluzszego, zatem liczy sie tylko wystajaca reszta dluzszego.
// 3. Reszta jest zawsze sufiksem jednego z danych slow, wiec stanow (slowo, pozycja) jest najwyzej 5000.
// 4. BFS po resztach: dopisujemy slowo w, ktore musi sie zgadzac z reszta na wspolnej dlugosci, a nowa reszta
//    to to, co wystaje. Koniec, gdy reszta jest pusta. Przejscia kosztuja razem najwyzej 5000 * 5000.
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
    int k;
    cin >> k;
    vector<string> s(k + 2);        // s[0], s[1] - wyrownywane slowa
    for(auto &w : s){
        int d;
        cin >> d;
        if(d) cin >> w;
    }

    vector<vector<int>> odl(k + 2);
    for(int i = 0; i < k + 2; i++) odl[i].assign(s[i].size() + 1, -1);
    queue<pair<int,int>> q;         // reszta = sufiks slowa i od pozycji p
    int wyn = -1;
    auto dodaj = [&](int i, int p, int d){
        if(odl[i][p] != -1) return;
        odl[i][p] = d;
        if(p == (int)s[i].size()){  // pusta reszta - slowa rowne
            if(wyn == -1) wyn = d;
        }
        else q.push({i, p});
    };

    // porownuje reszte (i, p) ze slowem j i dodaje to, co wystaje
    auto dopisz = [&](int i, int p, int j, int d){
        int a = s[i].size() - p, b = s[j].size(), w = min(a, b);
        if(s[i].compare(p, w, s[j], 0, w) != 0) return;
        if(b <= a) dodaj(i, p + b, d);
        else dodaj(j, a, d);
    };

    dopisz(0, 0, 1, 0);
    while(!q.empty() && wyn == -1){
        auto [i, p] = q.front();
        q.pop();
        for(int j = 2; j < k + 2; j++) dopisz(i, p, j, odl[i][p] + 1);
    }
    if(wyn == -1) cout << "NIE" << endl;
    else cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
