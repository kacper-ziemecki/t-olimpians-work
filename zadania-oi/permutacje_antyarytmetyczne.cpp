// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Skrajne wyrazy trzywyrazowego ciagu arytmetycznego maja te sama parzystosc.
// 2. Jesli wypiszemy najpierw wszystkie parzyste, a potem wszystkie nieparzyste, to skrajne wyrazy (a z nimi
//    srodkowy, ktory stoi miedzy nimi) naleza do tej samej grupy.
// 3. Kazda grupe ukladamy tak samo rekurencyjnie, bo liczby pierwsze + i * krok zachowuja sie jak 0, 1, 2, ...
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

int n;

// wypisuje liczby a, a + krok, a + 2krok, ... mniejsze od n
void wypisz(int a, int krok){
    if(a >= n) return;
    if(a + krok >= n){
        cout << a << endl;
        return;
    }
    wypisz(a, 2 * krok);
    wypisz(a + krok, 2 * krok);
}

void solve(){
    cin >> n;
    wypisz(0, 1);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
