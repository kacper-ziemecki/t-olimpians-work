// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Liczba drzew BST o k wierzcholkach to liczba Catalana: c[k] = suma c[i] * c[k - 1 - i] po rozmiarze i lewego poddrzewa.
// 2. Kody ida najpierw wedlug korzenia, potem wedlug kodu lewego poddrzewa, na koncu prawego.
// 3. Wybieramy korzen odejmujac liczby drzew z mniejszymi korzeniami.
// 4. Z pozostalego numeru lewe poddrzewo dostaje numer n / c[prawe], a prawe n % c[prawe].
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

long long c[20];

// wypisuje kod numer n (od 0) drzewa z k liter zaczynajacych sie od litery a
void wypisz(long long n, int k, char a){
    if(k == 0) return;
    int i = 0; // rozmiar lewego poddrzewa
    while(n >= c[i] * c[k - 1 - i]){
        n -= c[i] * c[k - 1 - i];
        i++;
    }
    cout << char(a + i);
    wypisz(n / c[k - 1 - i], i, a);
    wypisz(n % c[k - 1 - i], k - 1 - i, a + i + 1);
}

void solve(){
    long long n;
    int k;
    cin >> n >> k;
    c[0] = 1;
    for(int i = 1; i <= k; i++)
        for(int j = 0; j < i; j++) c[i] += c[j] * c[i - 1 - j];
    wypisz(n - 1, k, 'a');
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
