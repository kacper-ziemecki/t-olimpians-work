// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zapałki (zap) - V OIG, etap I

    Obserwacje:
    1. Ogień nie przejdzie między zapałkami i oraz i+1 tylko wtedy, gdy obie są zwrócone
       główkami w przeciwne strony od złącza: x_i = 0 i x_{i+1} = 1.
    2. Ciąg bez wzorca "0 1" to ciąg postaci 1...1 0...0. Dla każdego punktu podziału k
       koszt to liczba zer wśród pierwszych k zapałek plus liczba jedynek wśród pozostałych.
    3. Przechodzimy po k od lewej, aktualizując oba liczniki.
    Złożoność: O(n).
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
    int n;
    cin >> n;
    string x;
    x.reserve(n);
    char c;
    while((int)x.size() < n && cin >> c) x += c; // cyfry mogą być rozdzielone spacjami
    int jedynki = 0;
    for(char ch : x) jedynki += (ch == '1');
    int zera_lewo = 0, jedynki_prawo = jedynki;
    int wynik = jedynki_prawo; // k = 0: same zera
    for(int k = 1; k <= n; k++){ // pierwsze k zapałek ma być jedynkami
        if(x[k - 1] == '0') zera_lewo++;
        else jedynki_prawo--;
        wynik = min(wynik, zera_lewo + jedynki_prawo);
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
