// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Żarówki (zarowki) - IX OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Patrzymy na różnice r_i = s_i xor s_(i+1) dla i = 1..N (s_(N+1) = 0). Operacja X zmienia
       stan żarówek 1..X, czyli zmienia dokładnie jedną różnicę: r_X.
    2. Wszystkie zgaszone <=> wszystkie r_i = 0, więc wynik to liczba i z s_i != s_(i+1).
    3. Zmiana żarówki X wpływa tylko na r_(X-1) i r_X - aktualizujemy licznik w O(1).
    Złożoność: O(N + M).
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
    int N, M;
    string s;
    cin >> N >> M >> s;
    s += '0'; // wirtualna zgaszona żarówka N+1
    auto granica = [&](int i){ return i >= 0 && s[i] != s[i + 1]; }; // r_i (0-indeksowane)
    int wynik = 0;
    for(int i = 0; i < N; i++) wynik += granica(i);
    string out = to_string(wynik) + '\n';
    for(int q = 0; q < M; q++){
        int x;
        cin >> x;
        x--;
        wynik -= granica(x - 1) + granica(x);
        s[x] ^= 1; // '0' <-> '1'
        wynik += granica(x - 1) + granica(x);
        out += to_string(wynik);
        out += '\n';
    }
    cout << out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
