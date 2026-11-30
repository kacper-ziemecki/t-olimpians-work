// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Przesuwanie króla (kro) - XVII OIJ, I etap

    Obserwacje:
    1. Jeden ruch króla zmienia kolumnę i rząd o co najwyżej 1 każde. Przy różnicach dx (kolumny)
       i dy (rzędy) potrzeba więc co najmniej max(|dx|, |dy|) ruchów.
    2. Tyle zawsze wystarczy: dopóki obie różnice są niezerowe, idziemy po skosie (zmniejszamy obie),
       a potem już prosto. Każdy ruch zmniejsza max(|dx|, |dy|) o 1.
    3. Król idzie monotonicznie w stronę celu, więc nigdy nie wyjdzie poza szachownicę.
    4. Nazwa ruchu: litera pionowa (N - w górę, S - w dół) + litera pozioma (E - w prawo, W - w lewo).
    Złożoność: O(8).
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
    string s, t;
    cin >> s >> t;
    int dx = t[0] - s[0]; // > 0: trzeba iść w prawo (E)
    int dy = t[1] - s[1]; // > 0: trzeba iść do góry (N)

    vector<string> ruchy;
    while(dx != 0 || dy != 0){ // obs. 2: póki się da - po skosie
        string r;
        if(dy > 0){ r += 'N'; dy--; }
        else if(dy < 0){ r += 'S'; dy++; }
        if(dx > 0){ r += 'E'; dx--; }
        else if(dx < 0){ r += 'W'; dx++; }
        ruchy.pb(r);
    }

    cout << ruchy.size() << endl;
    for(int i = 0; i < (int)ruchy.size(); i++) cout << ruchy[i] << (i + 1 < (int)ruchy.size() ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
