// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Żołnierze (zol) - II OIG, etap III

    Obserwacje:
    1. Żołnierze o tej samej wysokości mogą stać w dowolnej kolejności, więc dla jednego
       kierunku (najwyższy z lewej) jest prod (c_i!) ustawień, c_i - liczności grup wysokości.
    2. Ustawienia "malejące" i "rosnące" są różne (skrajny lewy żołnierz to raz najwyższy,
       raz najniższy), chyba że wszyscy są równi - wtedy wynik to po prostu n!.
       W przeciwnym razie wynik to 2 * prod (c_i!).
    3. Liczymy wynik modulo 10^4 oraz osobno "obciętą" prawdziwą wartość (min z 10^4), żeby
       wiedzieć, czy wypisać 4 cyfry z wiodącymi zerami, czy wszystkie cyfry małej liczby.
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
    int n;
    cin >> n;
    vector<int> w(n);
    for(auto &x : w) cin >> x;
    sort(w.begin(), w.end());
    const long long MOD = 10000;
    long long wynik = 1, obc = 1; // wynik mod 10^4, prawdziwa wartość obcięta do 10^4
    auto razy = [&](long long f){
        wynik = wynik * f % MOD;
        obc = min(MOD, obc * f);
    };
    for(int i = 0; i < n; ){
        int j = i;
        while(j < n && w[j] == w[i]) j++;
        for(int f = 2; f <= j - i; f++) razy(f); // (j - i)!
        i = j;
    }
    if(w[0] != w[n - 1]) razy(2); // dwa kierunki ustawienia
    if(obc >= MOD) cout << setw(4) << setfill('0') << wynik << endl;
    else cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
