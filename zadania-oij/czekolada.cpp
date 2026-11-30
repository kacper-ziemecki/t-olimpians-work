// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Czekolada (cze) - XV OIJ, II etap (sesja próbna)

    Obserwacje:
    1. Z tabliczki A x B można wyłamać prostokąt h x w wtedy i tylko wtedy, gdy h <= A i w <= B.
       Szukamy więc dzielnika h liczby N = C * D (N <= 10^18), dla którego h <= A i N / h <= B.
    2. Każdy dzielnik iloczynu C * D jest postaci c * d, gdzie c | C oraz d | D
       (wykładnik każdej liczby pierwszej rozkładamy między C i D).
    3. C i D mają po co najwyżej 1344 dzielniki - sprawdzamy wszystkie pary (<= ~1.8 mln).
    Złożoność: O(sqrt(C) + sqrt(D) + d(C) * d(D)).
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

vector<long long> dzielniki(long long x){
    vector<long long> d;
    for(long long i = 1; i * i <= x; i++)
        if(x % i == 0){
            d.pb(i);
            if(i != x / i) d.pb(x / i);
        }
    return d;
}

void solve(){
    long long a, b, c, d;
    cin >> a >> b >> c >> d;
    long long n = c * d;
    vector<long long> dc = dzielniki(c), dd = dzielniki(d);
    for(long long x : dc)
        for(long long y : dd){
            long long h = x * y; // dzielnik N
            if(h <= a && n / h <= b){ cout << "TAK" << endl; return; }
        }
    cout << "NIE" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
