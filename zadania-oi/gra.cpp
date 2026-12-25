// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Puste pola dziela pionki na stosy (byc moze puste). Stos 0 stoi tuz przed polem m, stos 1 przed nastepnym pustym polem od prawej itd.
// 2. Ruch pionkiem zabiera ze stosu i dowolnie wiele pionkow i dodaje je do stosu i-1. To Nim na schodach.
// 3. Jesli stos 0 jest niepusty, to wygrywa dokladnie kazdy ruch z niego.
// 4. Ruch ze stosu 1 do 0 przegrywa, wiec nikt go nie chce robic. Liczy sie xor X stosow o numerach parzystych (2, 4, ...): pozycja przegrywa, gdy X = 0.
// 5. Ruch wygrywajacy zmienia parzysty stos c na c^X: albo zabierajac z niego (c^X < c), albo dokladajac z nastepnego, nieparzystego stosu (gdy starczy w nim pionkow).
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
    int m, n;
    cin >> m >> n;
    vector<int> t(n);
    for(int &x : t) cin >> x;
    vector<pair<int, int>> s; // niepuste stosy od prawej: (numer, wielkosc)
    for(int i = n - 1, j; i >= 0; i = j - 1){
        j = i;
        while(j > 0 && t[j - 1] == t[j] - 1) j--;
        s.pb({m - t[i] - (n - 1 - i) - 1, i - j + 1}); // numer to liczba pustych pol po prawej (bez pola m)
    }
    if(s[0].first == 0){
        cout << s[0].second << endl;
        return;
    }
    int X = 0, wyn = 0;
    for(auto [nr, c] : s) if(nr % 2 == 0) X ^= c;
    for(int i = 0; i < (int)s.size() && X; i++){
        auto [nr, c] = s[i];
        if(nr % 2 == 0) wyn += (c ^ X) < c;
        else if(nr > 1){
            int b = i && s[i - 1].first == nr - 1 ? s[i - 1].second : 0; // stos, do ktorego dokladamy
            wyn += (b ^ X) > b && (b ^ X) - b <= c;
        }
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
