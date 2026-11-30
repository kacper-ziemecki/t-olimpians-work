// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Różnorodny ciąg (cia) - XVIII OIJ, I etap

    Obserwacje:
    1. Zamiast liczyć operacje maksymalizujemy sumę ciągu końcowego B: B_i <= A_i, a dodatnie B_i
       są parami różne. Wynik = suma(A) - suma(B).
    2. Sortujemy A malejąco. Istnieje optymalne B, w którym większe A_i dostaje nie mniejsze B_i
       (zamiana dwóch przydziałów, które "się krzyżują", nie psuje warunków ani sumy).
    3. Wtedy zachłannie: każdy kolejny element dostaje największą możliwą wartość, czyli
       B_i = min(A_i, B_{i-1} - 1), ale nie mniej niż 0 (zera mogą się powtarzać).
    4. Sumy do 2 * 10^11 - long long.
    Złożoność: O(N log N).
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

typedef long long ll;

void solve(){
    int n;
    cin >> n;
    vector<ll> a(n);
    ll sumA = 0;
    for(auto &x : a){
        cin >> x;
        sumA += x;
    }
    sort(a.rbegin(), a.rend()); // malejąco

    ll cur = LLONG_MAX, sumB = 0; // cur = wartość przydzielona poprzedniemu elementowi
    for(ll x : a){
        cur = max(0LL, min(x, cur - 1)); // obs. 3
        sumB += cur;
    }
    cout << sumA - sumB << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
